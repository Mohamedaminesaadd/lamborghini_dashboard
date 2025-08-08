document.addEventListener('DOMContentLoaded', function () {
  const needle = document.querySelector('.needle');
  const speedDisplay = document.querySelector('.speed');
  const gearDisplay = document.querySelector('.gear');
  const rpmLabel = document.querySelector('.rpm-label');
  const modeDisplay = document.querySelector('.mode');

  const val1 = document.querySelector('.val1');
  const val2 = document.querySelector('.val2');
  const val3 = document.querySelector('.val3');
  const val4 = document.querySelector('.val4');
  const val5 = document.querySelector('.val5');
  const val6 = document.querySelector('.val6');
  const val7 = document.querySelector('.val7');
  const val8 = document.querySelector('.val8');
  const val9 = document.querySelector('.val9');

  let rpm = 0;
  let speed = 0;
  let gear = 'n';
  let isAccelerating = false;
  let engineOn = false;
   let rpmreel =0;

  const minRotation = -155;
  const maxRotation = 90;

  function getRotationAngle(el) {
    const style = window.getComputedStyle(el);
    const matrix = style.transform;
    if (matrix !== 'none') {
      const values = matrix.match(/matrix\(([^)]+)\)/)[1].split(', ');
      const a = parseFloat(values[0]);
      const b = parseFloat(values[1]);
      const angle = Math.atan2(b, a) * (180 / Math.PI);
      return (angle + 360) % 360;
    }
    return 0;
  }

  function logNeedlePosition() {}

  function updateNeedle() {
    const rotation = minRotation + (rpm / 9000) * (maxRotation - minRotation);
    needle.style.transform = `rotate(${rotation}deg)`;

    const angleNeedle = getRotationAngle(needle);
    rpmreel = ((angleNeedle - minRotation) / (maxRotation - minRotation)) * 9000;
    let rpmRounded = Math.round(rpmreel);

    // Réinitialiser la taille de toutes les valeurs
    [val1, val2, val3, val4, val5, val6, val7, val8, val9].forEach(val => {
      if (val) {
        val.style.fontSize = "20px";
        val.style.transition = "font-size 0.3s linear";
        val.style.position = "absolute";
        val.style.top = "50%";
        val.style.left = "50%";
        val.style.transformOrigin = "bottom center";
      }
    });

    // Couleurs d'aiguille selon RPM
    if (rpm > 7000) {
      needle.style.background = 'linear-gradient(to top, #ff0000, #ff4d4d, #fff0f0)';
      rpmLabel.style.color = '#ff0000';
    } else if (rpm > 4000) {
      needle.style.background = 'linear-gradient(to top, #ff9900, #ffcc00, #fff0f0)';
      rpmLabel.style.color = '#ff9900';
    } else {
      needle.style.background = 'linear-gradient(to top, #00ff00, #99ff99, #fff0f0)';
      rpmLabel.style.color = '#fff';
    }

    // Affichage conditionnel des valeurs
    if (rpmRounded >= 13400 && rpmRounded < 14300 && val1  && isAccelerating) {
      val1.style.fontSize = "40px";
      val1.style.left = "48%";
    } else if (rpmRounded >= 14500 && rpmRounded < 15500 && val2 && isAccelerating) {
      val2.style.fontSize = "40px";
      val2.style.left = "47%";
    } else if (rpmRounded >= 15700 && rpmRounded < 16500 && val3  && isAccelerating) {
      val3.style.fontSize = "40px";
      val3.style.left = "46%";
    } else if (rpmRounded >= 16500 && rpmRounded < 17500 && val4  && isAccelerating) {
      val4.style.fontSize = "40px";
      val4.style.left = "45%";
    } else if (rpmRounded >= 17500 && rpmRounded < 18500 && val5  && isAccelerating) {
      val5.style.fontSize = "40px";
      val5.style.left = "44%";
    } else if (rpmRounded < 7000 && val6  &&isAccelerating) {
      val6.style.fontSize = "40px";
      val6.style.left = "50%";
    } else if (rpmRounded > 7000 && rpmRounded < 7500 && val7  && isAccelerating) {
      val7.style.fontSize = "40px";
      val7.style.left = "50%";
    } else if (rpmRounded >= 7500 && rpmRounded < 8500 && val8  && isAccelerating) {
      val8.style.fontSize = "40px";
      val8.style.left = "48%";
    } else if (rpmRounded >= 8500 && rpmRounded < 9500 && val9 && isAccelerating ) {
      val9.style.fontSize = "40px";
      val9.style.left = "45%";
    }

    rpmLabel.textContent = `${rpm} RPM`;
    console.log("Angle réel de rotation de needle :", angleNeedle.toFixed(1) + "°");
    console.log("RPM réel :", rpmRounded);
  }

  function updateSpeed() {
    if (gear === 'n') {
      speed = 0;
    } else {
      const gearRatio = parseInt(gear);
      speed = Math.floor((rpm * gearRatio) / 100);
      const maxSpeeds = [0, 50, 90, 130, 170, 210, 250, 300];
      if (gearRatio >= 1 && gearRatio <= 7) {
        speed = Math.min(speed, maxSpeeds[gearRatio]);
      }
    }

    speedDisplay.innerHTML = speed < 10
      ? `0${speed}<div class="klm">km/h</div>`
      : `${speed}<div class="klm">km/h</div>`;
    logNeedlePosition();
  }

  function changeGear(newGear) {
    gear = newGear;
    gearDisplay.textContent = gear;

    if (gear === 'n') {
      gearDisplay.style.color = '#e4c34d';
    } else if (parseInt(gear) >= 6) {
      gearDisplay.style.color = '#ff0000';
    } else {
      gearDisplay.style.color = '#00ff00';
    }
  }

  function accelerate() {
    if (!engineOn) return;
    rpm = gear === 'n'
      ? Math.min(rpm + 100, 1500)
      : Math.min(rpm + 200, 9000);

    updateNeedle();
    updateSpeed();
    if (isAccelerating) requestAnimationFrame(accelerate);
  }

  function decelerate() {
    rpm = Math.max(rpm - 99, 0);
    updateNeedle();
    updateSpeed();
    if (!isAccelerating && rpm > 0) requestAnimationFrame(decelerate);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'a' || e.key === 'A') {
      isAccelerating = true;
      if (!engineOn) {
        engineOn = true;
        modeDisplay.textContent = 'CORSA';
        changeGear('1');
      }
      accelerate();
    }
    if (e.key >= '1' && e.key <= '7') changeGear(e.key);
    if (e.key === 'n' || e.key === 'N') changeGear('n');
  });

  document.addEventListener('keyup', function (e) {
    if (e.key === 'a' || e.key === 'A') {
      isAccelerating = false;
      decelerate();
    }
  });

  updateNeedle();
  updateSpeed();
  changeGear('n');
});
