const byId = id => document.getElementById(id);
document.querySelectorAll('video,audio').forEach(player => {
  player.onplay = () => document.querySelectorAll('video,audio').forEach(other => {
    if (other !== player) other.pause();
  });
});

// Close the Bootstrap menu after choosing a section.
const links = document.querySelectorAll('.nav-link');
links.forEach(link => link.onclick = () => {
  bootstrap.Collapse.getOrCreateInstance(byId('menu'), {toggle:false}).hide();
});
function highlightSection() {
  let current = links[0];
  for (const link of links) {
    if (document.querySelector(link.hash).getBoundingClientRect().top <= 135) current = link;
  }
  if (scrollY + innerHeight >= document.body.scrollHeight - 3) current = links[4];
  links.forEach(link => link.classList.toggle('active', link === current));
}
addEventListener('scroll', highlightSection);
highlightSection();

// Names, descriptions and practice clues share the same order as the case drawings.
const parts = [
  ['Motherboard','The main circuit board connects the processor, memory and expansion cards. Match its size to the case, and check CPU socket and BIOS support.','Which main board connects all the other parts?'],
  ['Processor (CPU)','The central processing unit runs instructions. Look up the exact CPU on the board manufacturer’s support list, including the minimum BIOS version.','Which chip runs instructions and sits in the square socket?'],
  ['Memory (RAM)','RAM holds data while applications are running. Match the board’s DDR generation and check which slots to fill first.','Which part stores working data only while the PC has power?'],
  ['M.2 SSD','A solid-state drive keeps your files after shutdown. Check the supported drive length, mounting point and interface, such as PCIe NVMe.','Which slim drive holds files after shutdown and fits the M.2 slot?'],
  ['CPU cooler','The cooler transfers heat away from the processor. Check socket brackets, height, memory clearance and your case’s limits.','What mounts over the processor to carry heat away?'],
  ['Power supply','The PSU converts wall power into the voltages the computer needs. Check size, wattage and the required CPU and graphics power connectors.','Which unit converts wall power for the components?'],
  ['Graphics card','A dedicated graphics card renders images and drives your display. Check card length, thickness and power requirements.','Which card plugs into the long PCIe slot and drives the monitor?'],
  ['Power cables','The 24-pin motherboard, CPU and graphics power leads serve different connectors. Use only cables approved for your exact power supply.','What carries power from the PSU to the board and graphics card?']
];
function button(parent, label, action) {
  const item = document.createElement('button');
  item.type = 'button';
  item.textContent = label;
  item.onclick = action;
  byId(parent).append(item);
  return item;
}
parts.forEach(([name, description]) => {
  const item = button('parts', name, () => {
    for (const other of byId('parts').children) other.setAttribute('aria-pressed', String(other === item));
    byId('partInfo').innerHTML = '<h3>' + name + '</h3><p>' + description + '</p>';
  });
});
byId('parts').firstChild.click();

// Keep preparation checkmarks on this device.
const checks = [...document.querySelectorAll('.checks input')];
function countReady() {
  byId('ready').textContent = checks.filter(c => c.checked).length + ' / ' + checks.length;
}
checks.forEach((box, i) => {
  try { box.checked = localStorage.getItem('pc-prep-' + i) === 'true'; } catch {}
  box.onchange = () => {
    try { localStorage.setItem('pc-prep-' + i, box.checked); } catch {}
    countReady();
  };
});
countReady();

// Selecting an instruction also changes its illustration.
const steps = [
  ['Seat the processor','Lay the motherboard flat on its box. Release the socket arm and open the retention frame as directed. Align the corner triangle and notches. Lower the CPU by its edges without pressure, then close the frame and latch. Keep the protective cover.','cpu-installation','Match the two corner markers before lowering the chip.'],
  ['Install memory','Check the manual for the recommended pair, often A2 and B2. Open the movable clips. Align each stick’s notch with the key in its slot. Press straight down evenly until the clips lock.','ram-installation','The gap in the contacts lines up with the raised key.'],
  ['Fit the M.2 drive','Remove the slot cover if present. Set the standoff for the drive length. Insert the SSD at the angle specified in the manual, lower it, then secure it with the screw or catch. Remove thermal pad film before replacing the heatsink.','build4','The slim SSD sits above the long PCIe slot in this example.'],
  ['Mount the CPU cooler','Follow the cooler’s bracket instructions. Remove protective film from its base. Use the supplied thermal paste instructions only if paste is not already applied. Tighten evenly in alternating turns and connect the fan to CPU_FAN.','build5','An air cooler sits directly over the CPU.'],
  ['Prepare the case and PSU','Remove the side panels. Match standoffs to board mounting holes and remove any extra ones. With the PSU unplugged, orient its fan toward a clear vent. Secure it with the supplied screws. Route CPU power before the board blocks access.','build6','The power supply is at the bottom of this example case.'],
  ['Secure and wire the board','Fit the rear I/O shield first if separate. Lower the board onto the matching standoffs, align the rear ports and gently tighten screws. Connect the 24-pin board power, CPU EPS power, case fans, front USB, audio and switch leads using the manual’s pin map.','motherboard','Locate CPU power at the top and the 24-pin connector on the right.'],
  ['Add the graphics card','Remove the matching rear slot covers. Release the primary PCIe x16 slot latch. Align the card and press straight in until seated. Secure the bracket to the case. Fully insert the specified GPU power plug or plugs if required.','gpu-installation','Align the card edge with the primary long slot.'],
  ['Check the first boot','Clear loose screws and keep cables away from fans. Verify power connections and close the case. Connect the monitor to the graphics card and attach a keyboard. Plug in, switch on the PSU and press the case power button. Enter setup using the manual’s key, often Delete or F2. Check CPU temperature, RAM capacity and SSD detection before installing an operating system.','build8','The yellow lines illustrate power routes, not exact wiring.']
];
steps.forEach(([title, explanation, image, caption], i) => {
  const step = document.createElement('details');
  step.innerHTML = '<summary>' + (i+1) + '. ' + title + '</summary><p>' + explanation + '</p>';
  byId('steps').append(step);
  step.ontoggle = () => {
    if (!step.open) return;
    for (const other of byId('steps').children) if (other !== step) other.open = false;
    byId('stepArt').src = 'images/' + image + '.svg';
    byId('stepArt').alt = caption;
    byId('caption').textContent = caption;
  };
});
byId('steps').firstChild.open = true;

// The drawing advances only after a correct choice.
let installed = 0;
function drawCase() {
  byId('case').src = 'images/build' + installed + '.svg';
  byId('case').alt = installed ? 'Case with ' + parts.slice(0,installed).map(p => p[0]).join(', ') : 'Empty PC case';
  byId('progress').textContent = installed + ' / 8 installed';
  byId('meter').value = installed;
  byId('clue').textContent = installed === parts.length ? 'Build complete! Try the quiz below.' : parts[installed][2];
  for (const item of byId('options').children) {
    item.disabled = Number(item.dataset.index) < installed;
  }
}
[3,6,1,7,4,0,5,2].forEach(i => {
  const item = button('options', parts[i][0], () => {
    if (i === installed) {
      installed++;
      drawCase();
      byId('message').textContent = parts[i][0] + ' installed.';
    } else {
      byId('message').textContent = 'Try again. ' + parts[i][1].split('. ')[0] + '.';
    }
  });
  item.dataset.index = i;
});
byId('reset').onclick = () => {
  installed = 0;
  byId('message').textContent = 'Build reset.';
  drawCase();
};
drawCase();

// Customize a question below. The answer index starts at zero.
const quiz = [
  ['The CPU does not drop into its socket. What should you do?', ['Push on the center','Recheck the socket and alignment','Tighten the cooler','Close the latch harder'], 1, 'A compatible, correctly oriented CPU should settle without force.'],
  ['Where do two memory sticks belong?', ['Any two slots','Always the two nearest the CPU','The pair specified in the board manual','In the PCIe slots'], 2, 'The manual identifies the recommended dual-channel pair.'],
  ['Which part keeps your files after shutdown?', ['SSD','RAM','Cooler','CPU'], 0, 'An SSD provides nonvolatile storage.'],
  ['What should you check before powering on?', ['The case lighting','The wallpaper','The keyboard language','Power plugs, fan clearance and loose screws'], 3, 'Check connections and clear all loose objects first.'],
  ['Your computer has a dedicated graphics card. Where should you connect the display?', ['Front USB port','Graphics card video output','Power supply','Ethernet port'], 1, 'Use a compatible video port on the graphics card.']
];
let question = 0;
let score = 0;
function showQuestion() {
  byId('answers').replaceChildren();
  byId('feedback').textContent = '';
  byId('next').hidden = true;
  if (question === quiz.length) {
    byId('question').textContent = 'You scored ' + score + ' out of ' + quiz.length;
    byId('next').textContent = 'Try again';
    byId('next').hidden = false;
    return;
  }
  const [prompt, choices, correct, why] = quiz[question];
  byId('question').textContent = (question+1) + ' / ' + quiz.length + ' · ' + prompt;
  choices.forEach((choice,i) => {
    const item = button('answers', choice, () => {
      for (const answer of byId('answers').children) answer.disabled = true;
      byId('answers').children[correct].classList.add('correct');
      if (i === correct) score++;
      else item.classList.add('wrong');
      byId('feedback').textContent = (i === correct ? 'Correct. ' : 'Answer: ' + choices[correct] + '. ') + why;
      byId('next').textContent = question === quiz.length-1 ? 'See score' : 'Next question';
      byId('next').hidden = false;
    });
  });
}
byId('next').onclick = () => {
  if (question === quiz.length) { question = 0; score = 0; }
  else question++;
  showQuestion();
};
showQuestion();

// Browsers without an install prompt get manual instructions.
let promptEvent;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  promptEvent = event;
});
byId('install').onclick = async () => {
  if (promptEvent) {
    await promptEvent.prompt();
    promptEvent = null;
  } else bootstrap.Modal.getOrCreateInstance(byId('instructions')).show();
};
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => byId('offline').textContent = 'Core lesson saved offline')
    .catch(() => byId('offline').textContent = 'Offline setup failed. Try reloading online.');
} else byId('offline').textContent = 'Offline access needs HTTPS or localhost';
