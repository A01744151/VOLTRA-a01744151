(() => {
  const $ = id => document.getElementById(id);
  const inputs = {
    angle: $('angle'), irradiance: $('irradiance'), shade: $('shade'),
    temperature: $('temperature'), resistance: $('resistance')
  };
  const ranges = Object.entries(inputs);
  const fmt = (n, digits = 0) => new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  }).format(n);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const angleLabels = { direct: 'directa', tilted: 'inclinada', down: 'cara abajo' };

  function update() {
    const angle = Number(inputs.angle.value);
    const irradiance = Number(inputs.irradiance.value);
    const shade = Number(inputs.shade.value);
    const temperature = Number(inputs.temperature.value);
    const resistance = Number(inputs.resistance.value);
    const cosine = Math.max(0, Math.cos(angle * Math.PI / 180));
    const effective = irradiance * cosine * (1 - shade / 100);
    const isc = 10 * effective / 1000;
    const tempFactor = clamp(1 - 0.0035 * (temperature - 25), 0.72, 1.09);
    const voc = effective > 1 ? 38 * tempFactor * Math.min(1, 0.88 + effective / 5000) : 0;
    const current = isc > 0 ? Math.min(isc, voc / (resistance + (voc * 0.24 / isc))) : 0;
    const voltage = current > 0 ? current * resistance : 0;
    const power = voltage * current;

    $('angleOut').value = fmt(angle);
    $('irradianceOut').value = fmt(irradiance);
    $('shadeOut').value = fmt(shade);
    $('temperatureOut').value = fmt(temperature);
    $('resistanceOut').value = fmt(resistance);
    $('voltage').value = fmt(voltage, 1);
    $('current').value = fmt(current, 2);
    $('power').value = fmt(power, 1);
    $('energy').value = fmt(power, 1);
    $('loadStatus').textContent = power < 0.1 ? 'Casi no llega luz al módulo; la carga recibe muy poca energía.' : `En una hora, esta carga usaría aproximadamente ${fmt(power, 1)} Wh.`;

    ranges.forEach(([key, input]) => {
      const min = Number(input.min), max = Number(input.max);
      input.style.setProperty('--fill', `${100 * (Number(input.value) - min) / (max - min)}%`);
    });
    const mode = angle > 135 ? 'down' : angle > 10 ? 'tilted' : 'direct';
    $('scene').dataset.orientation = mode;
    $('scene').dataset.shade = String(shade >= 15);
    document.querySelectorAll('.orientation').forEach(button => {
      const active = button.dataset.mode === mode && (mode !== 'tilted' || angle === 45);
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    const factors = [];
    factors.push(`la luz efectiva equivale a ${fmt(effective)} W/m²`);
    if (shade > 0) factors.push(`la sombra reduce la irradiancia ${fmt(shade)}%`);
    if (angle >= 90) factors.push('el panel recibe la luz de canto o por su cara opuesta');
    if (temperature > 25) factors.push('el calor reduce el voltaje disponible');
    $('explanation').textContent = `La celda separa cargas cuando absorbe luz. En este escenario, ${factors.join('; ')}. El circuito entrega ${fmt(voltage, 1)} V y ${fmt(current, 2)} A a la resistencia seleccionada; la potencia es el producto de ambos valores.`;
  }

  ranges.forEach(([, input]) => input.addEventListener('input', update));
  document.querySelectorAll('.orientation').forEach(button => button.addEventListener('click', () => {
    inputs.angle.value = button.dataset.angle;
    update();
  }));
  $('reset').addEventListener('click', () => {
    inputs.angle.value = 0; inputs.irradiance.value = 800; inputs.shade.value = 0;
    inputs.temperature.value = 25; inputs.resistance.value = 100;
    document.body.classList.remove('paused');
    $('motionToggle').textContent = 'Ⅱ Pausar animación';
    $('motionToggle').setAttribute('aria-pressed', 'false');
    $('challengeFeedback').textContent = 'Elige una prueba y mira cómo responden las lecturas.';
    update();
  });
  $('motionToggle').addEventListener('click', event => {
    const paused = !document.body.classList.contains('paused');
    document.body.classList.toggle('paused', paused);
    event.currentTarget.textContent = paused ? '▶ Reanudar animación' : 'Ⅱ Pausar animación';
    event.currentTarget.setAttribute('aria-pressed', String(paused));
  });
  document.querySelectorAll('[data-challenge]').forEach(button => button.addEventListener('click', () => {
    const kind = button.dataset.challenge;
    if (kind === 'sun') {
      inputs.irradiance.value = Math.min(1000, Number(inputs.irradiance.value) + 200);
      $('challengeFeedback').textContent = 'Con más irradiancia llegan más fotones: normalmente aumenta la corriente y, con ella, la potencia.';
      $('challengeText').textContent = 'Observa cuánto suben la corriente y la potencia al aumentar la luz.';
    } else if (kind === 'shade') {
      inputs.shade.value = Math.min(80, Number(inputs.shade.value) + 25);
      $('challengeFeedback').textContent = 'La sombra limita la luz disponible y reduce la corriente que el módulo puede entregar.';
      $('challengeText').textContent = 'Compara la salida con menos luz llegando a la superficie del panel.';
    } else {
      inputs.temperature.value = Math.min(70, Number(inputs.temperature.value) + 20);
      $('challengeFeedback').textContent = 'Al calentarse la celda, el voltaje suele bajar; por eso la potencia puede disminuir aunque la luz siga igual.';
      $('challengeText').textContent = 'Mantén la irradiancia y compara el voltaje con una celda más caliente.';
    }
    update();
  }));

  const style = document.createElement('style');
  style.textContent = '.paused .photon,.paused .electron{animation-play-state:paused!important}';
  document.head.append(style);
  update();
})();
