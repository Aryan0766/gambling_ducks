// wait for the pixel font to load, then start the game
document.fonts.load('16px "Press Start 2P"').finally(startGame);

function startGame () {
  // make the canvas (the font option makes ALL text pixelated)
  kaplay({
    width: 900,
    height: 540,
    letterbox: true,
    background: [20, 10, 40],
    crisp: true,
    font: "'Press Start 2P', monospace",
    buttons: {
      moveUp: { keyboard: ["up", "w"], gamepad: ["dpad-up"] },
      moveDown: { keyboard: ["down", "s"], gamepad: ["dpad-down"] },
      moveLeft: { keyboard: ["left", "a"], gamepad: ["dpad-left"] },
      moveRight: { keyboard: ["right", "d"], gamepad: ["dpad-right"] },
      enter: { keyboard: ["enter", "space"], gamepad: [] },
      back: { keyboard: ["escape"], gamepad: [] },
      equip: { keyboard: ["e"], gamepad: [] },
      save: { keyboard: ["s"], gamepad: [] },
      book: { keyboard: ["b"], gamepad: [] },
      music: { keyboard: ["m"], gamepad: [] },
      help: { keyboard: ["h"], gamepad: [] },
      sell: { keyboard: ["x"], gamepad: [] },
    }
  });

  // 8bitdo d-pad fix: its d-pad comes in as one value on axis 9
  const DPAD_AXIS = 9;
  const DPAD_DIRS = [
    [-1.0, ["moveUp"]],
    [-0.714, ["moveUp", "moveRight"]],
    [-0.429, ["moveRight"]],
    [-0.143, ["moveDown", "moveRight"]],
    [0.143, ["moveDown"]],
    [0.429, ["moveDown", "moveLeft"]],
    [0.714, ["moveLeft"]],
    [1.0, ["moveUp", "moveLeft"]],
  ];
  let dpadHeld = [];

  // 8bitdo face buttons: raw button numbers from the gamepad tester
  const PAD_BUTTONS = {
    enter: 0, // A
    back: 1,  // B
    save: 3,  // X
    equip: 4, // Y
    book: 8,  // L2
    music: 9, // R2
    help: 7, // R
    sell: 6, // L
  };

  function readDpad () {
    const pad = [...navigator.getGamepads()].find((p) => p);
    let now = [];
    if (pad && pad.axes.length > DPAD_AXIS) {
      const v = pad.axes[DPAD_AXIS];
      for (const [value, btns] of DPAD_DIRS) {
        if (Math.abs(v - value) < 0.1) now = [...btns];
      }
    }
    if (pad) {
      for (const name in PAD_BUTTONS) {
        const b = pad.buttons[PAD_BUTTONS[name]];
        const held = dpadHeld.includes(name);
        // triggers press past halfway, and stay held until mostly let go
        if (b && (b.value > 0.6 || (held && b.value > 0.2))) now.push(name);
      }
    }
    for (const b of now) {
      if (!dpadHeld.includes(b)) pressButton(b);
    }
    for (const b of dpadHeld) {
      if (!now.includes(b)) releaseButton(b);
    }
    dpadHeld = now;
    requestAnimationFrame(readDpad);
  }
  readDpad();

  // load the files from the repo
  loadSprite("pack", "tcg-packs/spacePack.png");
  loadSound("casino", "sounds/casino_ambiance.mp3");
  loadSound("rip", "sounds/rippingSound.MP3");
  loadSound("shake", "sounds/shakingSound.mp3");
    loadSound("flap","sounds/flap.mp3")

  // loading claw machine assets
  loadSprite("blind_box", "blind_boxes/blind_box.png");
  loadSprite("claw_bg", "blind_boxes/claw_machine.png");
  loadSprite("claw", "blind_boxes/claw_sheet.png", {
    sliceX: 18,
    anims: {
      drop: { from: 0, to: 7, speed: 12 },
      grab: { from: 8, to: 10, speed: 12 },
      rise: { from: 11, to: 17, speed: 12 },
    },
  });
  loadSprite("claw_box", "blind_boxes/claw_box.png");
  loadSprite("bow", "blind_boxes/bow.png");
  loadSprite("party_hat", "blind_boxes/party_hat.png");
  loadSprite("gold_crown", "blind_boxes/gold_crown.png");
  loadSprite("flower_pin", "blind_boxes/flower_pin.png");
  loadSprite("sweater", "blind_boxes/sweater.png");
  loadSprite("cape", "blind_boxes/cape.png");
  loadSprite("golden_duck", "blind_boxes/golden_duck.png");
  loadSprite("default_duck", "blind_boxes/default_duck.png");
  loadSprite("card_holder", "blind_boxes/cardholder_sheet.png", {sliceX: 5, sliceY: 2});

  const SKINS = ["bow", "party_hat", "gold_crown", "flower_pin", "sweater", "cape"];
  
  const SKIN_SPRITES = {
    bow: "bow_duck",
    cape: "cape_duck",
    sweater: "sweater_duck",
    party_hat: "party_duck",
    gold_crown: "crown_duck",
    flower_pin: "flower_duck",
    golden_duck: "gold_duck",
    default_duck: "duck"
  }

  // the golden duck card is bigger (600x840) than the others (400x560), so it gets 2/3 the scale
  function cardScale (name, base) {
    if (name === "golden_duck") {
      return base * 2 / 3;
    }
    return base;
  }

  // coins for selling a duplicate skin
  const SELL_PRICE = 5;
  const GOLDEN_SELL_PRICE = 20;

  // loading tcg machine assets
  loadSprite("spacePack", "tcg-packs/spacePack.png");
  loadSprite("topPack", "tcg-packs/bottomPack.png");
  loadSprite("botPack", "tcg-packs/topPack.png");
  loadSprite("capsules", "tcg-packs/tcgCapsules.png");
  loadSprite("gacha-machine", "tcg-packs/tcgMachine.png");
  loadSprite("basic-machine", "tcg-packs/tcgMachineBasic.png");
  loadSprite("twist", "tcg-packs/tcgTwist.png");
  loadSprite("common1", "tcg-packs/common1.png");
  loadSprite("common2", "tcg-packs/common2.png");
  loadSprite("common3", "tcg-packs/common3.png");
  loadSprite("uncommon1", "tcg-packs/uncommon1.png");
  loadSprite("uncommon2", "tcg-packs/uncommon2.png");
  loadSprite("rare", "tcg-packs/rare1.png");

  // the slot symbols sheet
  loadSprite("symbols", "ducks/symbols.png", {
    sliceX: 5
  });
  
  const DUCK_ANIMS = {
    idle: {
        from: 0,
        to: 5,
        loop: true,
        speed: 4
      }, // standing still
      left: {
        from: 6,
        to: 11,
        loop: true,
        speed: 10
      }, // walking left
      right: {
        from: 12,
        to: 17,
        loop: true,
        speed: 10
      }, // walking right
      jump: {
        from: 18,
        to: 23,
        speed: 12
      }, // hop
      happy: {
        from: 24,
        to: 29,
        loop: true,
        speed: 8
      }, // celebrate
  };

  // the duck sprite sheet and different skins
  loadSprite("duck", "ducks/duck_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
   loadSprite("bow_duck", "ducks/bow_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
   loadSprite("cape_duck", "ducks/cape_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
   loadSprite("crown_duck", "ducks/crown_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
   loadSprite("flower_duck", "ducks/flower_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
   loadSprite("party_duck", "ducks/party_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
   loadSprite("sweater_duck", "ducks/sweater_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
   loadSprite("gold_duck", "ducks/gold_spritesheet.png", {
    sliceX: 6, sliceY: 5, anims: DUCK_ANIMS
  });
 
  // the flower sprite sheet
  loadSprite("flower", "duckman/flower.png");

  // game variables

  let coins = 100; // base coins player starts out with
  let music = null; // bg music
  let musicOn = true; // what the player picked on the music switch (on by default)
  let won_boxes = 0; // boxes won from the claw machine
  let claw_tries = 0; // total drops the first one always misses
  let collection = ["default_duck"]; // aquired/saved skins, the default card is always here
  let equipped = null; // current skin of the duck
  let helpOpen = false; // is the how-to-play pop-up showing right now?
  let seenHelp = false; // the pop-up opens by itself the first time only
  let helpOpenedAt = 0; // when it opened (so the same key press that opened it can't close it)

  // TCG Variables
  const commonCard = 0.65;
  const uncommonCard = 0.30;
  const rareCard = 0.05;
  const totalCards = 3;
  const packCost = 10;

  const CARD_SELECTION = {
    common: ["common1", "common2", "common3"],
    uncommon: ["uncommon1", "uncommon2"],
    rare: ["rare"],
  };

  /*
      TCG Functions
  */

  // Returns the card rarity from the randomly generated percentage
  function cardRarity (p) {
    if (p <= rareCard) {
      return "rare";
    }
    if (p <= uncommonCard) {
      return "uncommon";
    }
    return "common";
  }

  // Returns random card based off the rarity selection
  function getRandomCard (selection) {
    let index = Math.floor(Math.random() * selection.length);
    return selection[index];
  }

  // Returns pack with 3 random cards
  function getPack () {
    const pack = [];

    for (let i = 0; i < 3; i++) {
      let rarity = Math.random();
      let cardR = cardRarity(rarity);
      let card = getRandomCard(CARD_SELECTION[cardR]);

      // Puts card in the pack
      pack.push({
        slot: i + 1,
        cardR,
        card
      });
    }

    return pack;
  }

  // sounds

  const SOUND_FILES = {
    spin: "sounds/spinstudio-arcade-sound.mp3",
    reelStop: "",
    win: "sounds/money-soundfx.mp3",
    jackpot: "sounds/here-come-the-money-casinoze.mp3",
    lose: "sounds/downer_noise.mp3",
    betUp: "sounds/bet-button-up.mp3",
    betDown: "sounds/bet-button-down.mp3",
    coinInsert: "sounds/coin_insert.mp3", // paying for a claw turn
    clawMove: "sounds/claw_move.mp3", // loops while steering the claw
    clawDrop: "sounds/claw_drop.mp3", // claw going down
    clawGrab: "sounds/claw_grab.mp3", // claw closing
    clawMiss: "sounds/claw_miss.mp3", // came up empty
    prizeDrop: "sounds/prize_drop.mp3", // box lands in the chute
    boxOpen: "sounds/box_open.mp3", // opening the blind box
    skinReveal: "sounds/skin_reveal.mp3", // normal skin shows up
    goldenDuck: "sounds/golden_duck.mp3", // rare golden duck
    pageFlip: "sounds/page_flip.mp3", // collection book page turn
    equipClick: "sounds/equip_click.mp3", // equipping a skin
    letsGoGambling: "sounds/lets_go_gambling.mp3", // going from the start screen to the lobby
  };

  // load all sound files
  for (const name in SOUND_FILES) {
    if (SOUND_FILES[name] !== "") loadSound(name, SOUND_FILES[name]);
  }

  // plays a sound by name 
  function playSound (name, options) {
    if (SOUND_FILES[name] === "") return null;
    return play(name, options);
  }


  // helper functions

  // buttons
  function makeButton (words, x, y, w, h, btnColor, action) {
    const button = add([rect(w, h), pos(x, y), anchor("center"), color(btnColor), area()]);
    const label = add([text(words, {
      size: 16
    }), pos(x, y), anchor("center")]);
    button.onClick(action);
    return label;
  }

  // bg music can turn it on or off
  function startMusic () {
    if (!music) music = play("casino", {
      loop: true,
      volume: 0.4
    });
  }

  function stopMusic () {
    if (music) {
      music.stop();
      music = null;
    }
  }

  // on off music switch
  function makeMusicSwitch (x, y) {
    add([text("MUSIC", {
      size: 12
    }), pos(x - 85, y), anchor("center"), color(255, 255, 255)]);
    const track = add([rect(90, 36), pos(x, y), anchor("center"), color(60, 60, 120), outline(3, rgb(255, 255, 255)), area()]);
    const knob = add([rect(28, 28), pos(x, y), anchor("center"), color(255, 255, 255)]);
    const word = add([text("", {
      size: 12
    }), pos(x, y), anchor("center"), color(255, 255, 255)]);

    // show the switch the right way round
    function refresh () {
      if (music) {
        track.color = rgb(70, 160, 90);
        knob.pos.x = x + 22;
        word.pos.x = x - 14;
        word.text = "ON";
      } else {
        track.color = rgb(60, 60, 120);
        knob.pos.x = x - 22;
        word.pos.x = x + 14;
        word.text = "OFF";
      }
    }

    function toggle () {
      if (music) stopMusic();
      else startMusic();
      musicOn = music !== null; // remember the choice for the other screens
      refresh();
    }

    track.onClick(toggle);
    onButtonPress("music", toggle);
    refresh();
  }

  // HOW TO PLAY pop-up: a dark cover + a box with the instructions.
  // everything in it has the tag "help", so hideHelp() can remove it all at once.
  // to change the instructions, edit the two lists below.
  const HELP_CONTROLS = [
    "WALK: ARROWS / WASD / STICK / D-PAD",
    "USE A MACHINE: SPACE / ENTER / A",
    "BACK: ESC OR B BUTTON     MUSIC: M",
    "COLLECTION BOOK: B KEY OR L2     HELP: H OR R",
  ];
  const HELP_GAMES = [
    "DUCK SLOTS: SPIN, LEFT/RIGHT = BET",
    "3 DUCKS x25   3 SAME x5   PAIR = BET BACK",
    "TCG GACHA: ENTER = 10 COINS, OPEN PACK",
    "CLAW: ENTER = 10 COINS FOR 2 DROPS",
    "DUCKMAN: SPACE = FLAP, AVOID THE PIPES",
  ];

  // instructions for the claw machine pop-up
  const CLAW_HELP_CONTROLS = [
    "MOVE CLAW: LEFT/RIGHT, A/D OR D-PAD",
    "PAY 10 COINS: SPACE / ENTER / A",
    "DROP CLAW: SPACE / ENTER / DOWN",
    "BACK TO LOBBY: ESC OR B     HELP: H OR R",
  ];
  const CLAW_HELP_GAMES = [
    "EACH TURN GIVES YOU 2 DROPS",
    "GRAB A BOX AND IT FALLS IN THE CHUTE",
    "OPEN IT FOR A RANDOM DUCK SKIN",
    "RARE GOLDEN DUCK = +30 COINS",
  ];
  let seenClawHelp = false; // claw pop-up opens by itself the first time only
  //for duckman machine
   const DUCKMAN_HELP = [
  "EARN POINTS TO EARN COINS",
  "EACH FLOWER COLLECTED IS 2 POINTS",
  "USE THE SPACE BAR OR B ON CONTROLLER TO JUMP",
  ];
  let seenDuckmanHelp = false; 


  function showHelp (controls = HELP_CONTROLS, games = HELP_GAMES) {
    if (helpOpen) return;
    helpOpen = true;
    helpOpenedAt = time();

    // dark cover over the whole screen (clicking it closes the pop-up)
    const cover = add([rect(900, 540), pos(0, 0), color(0, 0, 0), opacity(0.75), z(500), area(), "help"]);
    cover.onClick(hideHelp);

    // the box
    add([rect(840, 460), pos(450, 270), anchor("center"), color(25, 20, 70), outline(4, rgb(255, 80, 200)), z(501), "help"]);
    add([text("HOW TO PLAY", { size: 28 }), pos(450, 85), anchor("center"), color(255, 80, 200), z(502), "help"]);

    let y = 140;
    for (const line of controls) {
      add([text(line, { size: 14 }), pos(450, y), anchor("center"), color(90, 220, 255), z(502), "help"]);
      y += 30;
    }
    y += 20; // a gap between controls and games
    for (const line of games) {
      add([text(line, { size: 14 }), pos(450, y), anchor("center"), color(255, 214, 102), z(502), "help"]);
      y += 30;
    }
    add([text("PRESS SPACE / A / ESC OR CLICK TO CLOSE", { size: 12 }), pos(450, 480), anchor("center"), color(255, 255, 255), z(502), "help"]);
  }

  function hideHelp () {
    if (!helpOpen) return;
    if (time() - helpOpenedAt < 0.3) return; // ignore the key press that just opened it
    destroyAll("help");
    helpOpen = false;
  }

  // the neon signs
  function makeSign (words, x, y, signColor) {
    add([rect(230, 50), pos(x, y), anchor("center"), color(20, 10, 40), outline(4, signColor)]);
    add([text(words, {
      size: 20
    }), pos(x, y), anchor("center"), color(signColor)]);
  }

  // makes machine in the lobby
  function makeCabinet (x, words, spriteName, spriteScale, bodyColor, action, screenWords = "?") {

    add([rect(170, 250), pos(x, 270), anchor("center"), color(bodyColor), outline(4, rgb(255, 80, 200))]);

    add([rect(170, 34), pos(x, 162), anchor("center"), color(20, 10, 40), outline(4, rgb(90, 220, 255))]);
    add([text(words, {
      size: 12
    }), pos(x, 162), anchor("center"), color(90, 220, 255)]);

    add([rect(130, 120), pos(x, 255), anchor("center"), color(10, 10, 30), outline(4, rgb(90, 220, 255))]);
    if (spriteName) {
      add([sprite(spriteName), pos(x, 255), anchor("center"), scale(spriteScale)]);
    } else {
      add([text(screenWords, {
        size: 24
      }), pos(x, 255), anchor("center"), color(255, 214, 102)]);
    }
    // controls
    add([rect(150, 36), pos(x, 345), anchor("center"), color(60, 50, 120)]);
    add([circle(8), pos(x - 30, 345), color(255, 60, 160)]);
    add([circle(8), pos(x + 30, 345), color(90, 220, 255)]);

    // remember where this machine is, so the duck can find it
    return {
      x: x,
      action: action
    };
  }



  function makeDuck (x, y) {
    let skin;
    if (equipped) {
      skin = SKIN_SPRITES[equipped];
    } else {
      skin = "duck";
    }
    return add([sprite(skin, {
      anim: "idle"
    }), pos(x, y), anchor("bot"), scale(1.3), z(10)]);
  }


  // slot machine

  const SYMBOLS = ["duck", "gem", "bow", "coin", "egg"];
  const BET_STEPS = [5, 10, 25, 50, 100]; // the bets you can pick
  let betIndex = 1; // starts at 10

  // pick any symbol at random
  function randomSymbol () {
    return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  }


  function getPayout (reels) {
    const a = reels[0];
    const b = reels[1];
    const c = reels[2];

    if (a === b && b === c) {
      if (a === "duck") return {
        times: 25,
        text: "3 DUCKS! JACKPOT x25",
        sound: "jackpot"
      };
      return {
        times: 5,
        text: "3 " + a.toUpperCase() + "S! x5",
        sound: "win"
      };
    }
    if (a === b || b === c || a === c) {
      return {
        times: 1,
        text: "PAIR! BET BACK",
        sound: "win"
      };
    }
    return {
      times: 0,
      text: "NO LUCK",
      sound: "lose"
    };
  }

  // shows a symbol on the slot reel
  function makeSymbol (name, x, y) {
    return add([sprite("symbols", {
      frame: SYMBOLS.indexOf(name)
    }), pos(x, y), anchor("center"), scale(2), z(5)]);
  }


  // start screen

  scene("start", () => {
    const title = add([text("DUCK CASINO", {
      size: 48
    }), pos(450, 70), anchor("center"), color(255, 80, 200), opacity(1)]);
    add([text("~ the quack box casino ~", {
      size: 16
    }), pos(450, 125), anchor("center"), color(90, 220, 255)]);



    // big duck gently bobbing (wears the equipped skin when coming back from the lobby)
    const startSkin = equipped ? SKIN_SPRITES[equipped] : "duck";
    add([sprite(startSkin, { anim: "idle" }), pos(450, 250), anchor("center"), scale(4.5)]);

    helpOpen = false; // a fresh scene starts with the pop-up closed
    if (musicOn) startMusic(); // music is on by default on the start page
    makeButton("PLAY", 450, 490, 200, 50, rgb(236, 64, 160), () => {
      if (helpOpen) return; // pop-up is open: ignore
      playSound("letsGoGambling", { volume: 0.35 });
      go("lobby");
    });
    // play with enter/space or the controller (or close the pop-up if it is open)
    onButtonPress("enter", () => {
      if (helpOpen) { hideHelp(); return; }
      playSound("letsGoGambling", { volume: 0.35 });
      go("lobby");
    });
    // HOW TO PLAY button + H key
    makeButton("HOW TO PLAY", 160, 500, 250, 36, rgb(60, 60, 120), () => {
      if (!helpOpen) showHelp();
    });
    onButtonPress("help", () => {
      if (helpOpen) hideHelp(); else showHelp();
    });
    onButtonPress("back", () => hideHelp());
    makeMusicSwitch(790, 500);
  });



  // lobby

  scene("lobby", () => {
    helpOpen = false; // a fresh scene starts with the pop-up closed
    // back wall
    add([rect(900, 230), pos(0, 0), color(25, 20, 70)]);
    add([rect(900, 8), pos(0, 0), color(90, 220, 255)]);

    // signs on the wall
    makeSign("CASINO", 150, 70, rgb(255, 80, 200));
    makeSign("ARCADE", 750, 70, rgb(90, 220, 255));
    add([text("COINS: " + coins, {
      size: 14
    }), pos(450, 30), anchor("center"), color(255, 214, 102)]);
    add([text("WALK UP TO A MACHINE", {
      size: 14
    }), pos(450, 62), anchor("center"), color(255, 214, 102)]);
    add([text("ARROWS / WASD + SPACE", {
      size: 12
    }), pos(450, 90), anchor("center"), color(90, 220, 255)]);

    // checkered floor
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 15; col++) {
        const dark = (row + col) % 2 === 0;
        add([rect(60, 60), pos(col * 60, 230 + row * 60), color(dark ? rgb(20, 40, 110) : rgb(30, 60, 150))]);
      }
    }
    // machines in the lobby
    const slotMachine = makeCabinet(130, "DUCK SLOTS", null, 0, rgb(40, 30, 100), () => go("slots"), "777");
    const tcgMachine = makeCabinet(340, "TCG Gacha", null, 0, rgb(50, 50, 60), () => go("tcg-gacha-scene"), "TCG");
    const clawMachine = makeCabinet(550, "Claw Machine", null, 0, rgb(50, 50, 60), () => go("claw-machine-scene"), "Claw");
    const duckmanMachine = makeCabinet(760, "Duckman Machine", null, 0, rgb(50, 50, 60), () => go("duckman-machine-scene"), "Duckman");
    const machines = [slotMachine, tcgMachine, clawMachine, duckmanMachine];

    // msg when duck is at machine
    const duck = makeDuck(450, 505);
    let facing = "left";
    let currentAnim = "idle";

    function setAnim (name) {
      if (currentAnim === name) return;
      duck.play(name);
      currentAnim = name;
    }

    const prompt = add([text("PRESS SPACE", {
      size: 12
    }), anchor("center"), color(255, 214, 102), z(20)]);
    let near = null;

    onUpdate(() => {
      let dx = 0;
      let dy = 0;
      if (isButtonDown("moveLeft")) dx = -1;
      if (isButtonDown("moveRight")) dx = 1;
      if (isButtonDown("moveUp")) dy = -1;
      if (isButtonDown("moveDown")) dy = 1;

      // left stick on a controller
      const stick = getGamepadStick("left");
      if (Math.abs(stick.x) > 0.3) dx = Math.sign(stick.x);
      if (Math.abs(stick.y) > 0.3) dy = Math.sign(stick.y);
      if (helpOpen) { dx = 0; dy = 0; } // the duck stands still while the pop-up is open

      duck.pos.x = clamp(duck.pos.x + dx * 200 * dt(), 30, 870);
      duck.pos.y = clamp(duck.pos.y + dy * 200 * dt(), 420, 505);

      if (dx < 0) facing = "left";
      if (dx > 0) facing = "right";
      const moving = dx !== 0 || dy !== 0;
      if (moving) {
        duck.flipX = false;
        setAnim(facing); // left or right facing animation
      } else {
        setAnim("idle");
        duck.flipX = facing === "right"; // the idle row looks left, so flip it to look right
      }

      near = null;
      for (const m of machines) {
        if (duck.pos.dist(vec2(m.x, 400)) < 70) near = m;
      }
      prompt.hidden = near === null;
      prompt.pos = vec2(duck.pos.x, duck.pos.y + 20);
    });

    onButtonPress("enter", () => {
      if (helpOpen) { hideHelp(); return; } // close the pop-up first
      if (near) near.action();
    });

    makeButton("BACK", 80, 520, 130, 32, rgb(60, 60, 120), () => {
      if (!helpOpen) go("start");
    });
    // back to the start screen with escape or the controller (or close the pop-up)
    onButtonPress("back", () => {
      if (helpOpen) { hideHelp(); return; }
      go("start");
    });
    // HELP button + H key open the how-to-play pop-up again
    makeButton("HELP", 215, 520, 100, 32, rgb(60, 60, 120), () => {
      if (!helpOpen) showHelp();
    });
    onButtonPress("help", () => {
      if (helpOpen) hideHelp(); else showHelp();
    });
    makeMusicSwitch(790, 520);
      // b opens the collection book
    onButtonPress("book", () => {
      if (!helpOpen) go("collection", 0);
    });

    // the pop-up opens by itself the first time the player reaches the casino floor
    if (!seenHelp) {
      seenHelp = true;
      showHelp();
    }
  });

  // slots

  scene("slots", () => {
    add([text("DUCK SLOTS", {
      size: 28
    }), pos(450, 45), anchor("center"), color(255, 80, 200)]);

    add([rect(540, 230), pos(450, 205), anchor("center"), color(30, 20, 80), outline(6, rgb(255, 80, 200))]);
    const reelX = [310, 450, 590];
    const reelY = 205;
    for (const x of reelX) {
      add([rect(130, 170), pos(x, reelY), anchor("center"), color(245, 240, 225), outline(4, rgb(90, 220, 255))]);
    }

    add([polygon([vec2(0, -12), vec2(18, 0), vec2(0, 12)]), pos(190, reelY), color(255, 214, 102)]);
    add([polygon([vec2(0, -12), vec2(-18, 0), vec2(0, 12)]), pos(710, reelY), color(255, 214, 102)]);

    // display of each reel
    const shown = [null, null, null];

    function showSymbol (i, name) {
      if (shown[i]) destroy(shown[i]);
      shown[i] = makeSymbol(name, reelX[i], reelY);
    }
    showSymbol(0, "duck");
    showSymbol(1, "coin");
    showSymbol(2, "egg");

    // the text on screen
    const message = add([text("PRESS SPIN!", {
      size: 16
    }), pos(450, 350), anchor("center"), color(255, 214, 102)]);
    const coinText = add([text("", {
      size: 16
    }), pos(150, 400), anchor("center"), color(255, 214, 102)]);
    const winText = add([text("LAST WIN: 0", {
      size: 16
    }), pos(750, 400), anchor("center"), color(90, 220, 255)]);
    const betText = add([text("", {
      size: 16
    }), pos(450, 460), anchor("center"), color(255, 255, 255)]);

    function updateHud () {
      coinText.text = "COINS: " + coins;
      betText.text = "BET " + BET_STEPS[betIndex];
    }
    updateHud();

    let spinning = false;

    function changeBet (direction) {
      if (spinning) return;
      const newIndex = clamp(betIndex + direction, 0, BET_STEPS.length - 1);
      if (newIndex === betIndex) return;
      betIndex = newIndex;
      playSound(direction > 0 ? "betUp" : "betDown");
      updateHud();
    }

    let spinSound = null;

    function spin () {
      if (spinning) return;

      const bet = BET_STEPS[betIndex];
      if (coins < bet) {
        message.text = "NOT ENOUGH COINS";
        message.color = rgb(255, 90, 90);
        return;
      }

      coins -= bet;
      updateHud();
      spinning = true;
      message.text = "SPINNING...";
      message.color = rgb(90, 220, 255);
      spinSound = playSound("spin", {
        loop: true
      });

      // decide the result first
      const reels = [randomSymbol(), randomSymbol(), randomSymbol()];

      for (let i = 0; i < 3; i++) {
        const flicker = loop(0.05, () => showSymbol(i, randomSymbol()));
        wait(1 + i * 0.7, () => {
          flicker.cancel();
          showSymbol(i, reels[i]);
          playSound("reelStop");
        });
      }

      // once the last reel has stopped, pay out
      wait(2.5, () => finish(reels, bet));
    }

    function finish (reels, bet) {
      spinning = false;
      if (spinSound) {
        spinSound.stop();
        spinSound = null;
      }

      const result = getPayout(reels);
      const winnings = result.times * bet;
      coins += winnings;
      winText.text = "LAST WIN: " + winnings;

      if (winnings > 0) {
        message.text = result.text + "  +" + winnings;
        message.color = rgb(255, 214, 102);
      } else {
        message.text = result.text;
        message.color = rgb(255, 90, 160);
      }
      playSound(result.sound);

      // if you are broke, here is a free refill
      if (coins < BET_STEPS[0]) {
        coins += 20;
        message.text = "OUT OF COINS! +20 FREE";
      }
      updateHud();
    }

    //buttons
    makeButton("SPIN", 450, 400, 300, 50, rgb(236, 64, 160), spin);
    makeButton("-", 350, 460, 50, 44, rgb(60, 60, 120), () => changeBet(-1));
    makeButton("+", 550, 460, 50, 44, rgb(60, 60, 120), () => changeBet(1));
    onButtonPress("enter", spin);

    // change the bet with left/right or the controller d-pad
    onButtonPress("moveLeft", () => changeBet(-1));
    onButtonPress("moveRight", () => changeBet(1));

    makeButton("BACK", 80, 520, 130, 32, rgb(60, 60, 120), () => {
      if (!spinning) go("lobby"); // can't leave in the middle of a spin
    });
    // back to the lobby with escape or the controller
    onButtonPress("back", () => {
      if (!spinning) go("lobby");
    });
    makeMusicSwitch(790, 520);
  });

  // TCG Gacha Scene
  scene("tcg-gacha-scene", () => {
    let state = "idle";
    let packSprite = null;
    let seenCards = [];
    let index = 0;

    // Adds the coin text to the game
    const coinText = add([
      text("COINS:" + coins, {
        size: 16
      }),
      pos(20, 20),
      color(255, 214, 102),
      z(100),
    ]);

    const machine = add([
      sprite("basic-machine"),
      pos(center()),
      anchor("center"),
      scale(1.7),
    ]);

    const capsules = machine.add([
      sprite("capsules"),
      pos(),
      anchor("center"),
    ]);

    const twist = machine.add([
      sprite("twist"),
      pos(0, 0),
      //rotate(),
      anchor("center"),
    ]);

    // Player presses enter to insert coin
    onButtonPress("enter", () => {
      // Starts the machine to spin and get pack
      if (state === "idle") {
        // If player doesn't have enough coins, they cannot play
        if (coins < 10) {
          return;
        }
        coins -= 10;
        coinText.text = "COINS: " + coins;
        state = "spinning";

        let timer = 0;
        const spinTime = 4;

        // Sounds of the capsules moving in the machine
        const shake = play("shake", {
          
        });

        // Animates machine to show capsule is being fetches
        const spin = onUpdate(() => {
          timer += dt();

          // Makes capsules shake when machine is played
          capsules.pos = vec2(rand(-2, 2), rand(-2, 2));

          // Checks if machine is done getting pack and stops animation
          if (timer >= spinTime) {
            spin.cancel();

            twist.angle = 0;
            capsules.pos = vec2(0, 0);

            // Pack shows at the center of the screen
            packSprite = add([
              sprite("spacePack"),
              pos(center()),
              anchor("center"),
              scale(0.8),
              z(10),
            ]);

            // Changes state to open pack
            state = "ready";
          }
        });
        return;
      }

      // Player opens the pack and reveals the stack of cards
      if (state === "ready") {
        play("rip", {
          
        });

        // Makes sure previous pack is gone
        if (packSprite) {
          destroy(packSprite);
          packSprite = null;
        }

        let pack = getPack();

        for (let i = 0; i < pack.length; i++) {
          const card = add([
            sprite(pack[i].card),
            pos(center()),
            anchor("center"),
            scale(0.9),
            z(11 + i),
          ]);
          card.hidden = i > index;
          seenCards.push(card);
        }

        state = "reveal"
        return;
      }

      // Go through each card to see what player got
      if (state === "reveal") {
        index += 1;

        if (index < seenCards.length) {
          for (let i = 0; i < seenCards.length; i++) {
            seenCards[i].hidden = i > index;
          }
        } else {
          for (let i = 0; i < seenCards.length; i++) {
            seenCards[i].pos = vec2(270 + i * 180, height() / 2);
          }
          state = "end";
        }
        return;
      }

      // Resets pack and cards for next gacha
      if (state === "end") {
        for (let i = 0; i < seenCards.length; i++) {
          destroy(seenCards[i]);
        }

        seenCards = [];
        index = 0;
        state = "idle";
      }

    });

    // Sends player back to lobby
    onButtonPress("back", () => {
      go("lobby");
    });

  });

  // Claw Machine Scene
  scene("claw-machine-scene", () => {
    const FLOOR = 315; // bottom of the glass in the machine
    const LEFT_WALL = 345; // furthest left the claw can go
    const RIGHT_WALL = 555; // furthest right the claw can go
    const SPEED = 170; // speed of claw moving
    const CHUTE = 355; // the dropped prize goes here
    const RAIL_Y = 137; // where the claw sits on the rail
    const CARRY_Y = 200; // how high a box rides with the claw when grabbed
    const CLAW_COST = 10 // coins per claw machine play
    const DROPS_PER_TURN = 2; // drops you get for each payment
    let drops_left = 0; // drops left in this turn
    let mode = "idle"; // idle = waiting for the player to pay
    let grabStartY = 0; // box's height when the claw grabs it
    let grabbed = null; // box being grabbed
    let dropped = null; // box falling into chute
    let moveSound = null; // the humming sound while steering
    helpOpen = false; // a fresh scene starts with the pop-up closed

    // shows the claw machine instructions
    function clawHelp () {
      showHelp(CLAW_HELP_CONTROLS, CLAW_HELP_GAMES);
    }

    // stops the steering hum
    function stopMoveSound () {
      if (moveSound) {
        moveSound.stop();
        moveSound = null;
      }
    }

    // leaves the claw machine
    function leaveClaw () {
      stopMoveSound();
      go("lobby");
    }

    // claw machine background
    add([
      sprite("claw_bg"),
      pos(center()),
      anchor("center"),
      scale(0.6)
    ]);
    
    // shows available coins the player can use
    const coinText = add([
      text("COINS: "+ coins, {size: 16}),
      pos(20, 20),
      color(255, 214, 102),
      z(100)
    ]);
    
    // tells the player what to do
    const infoText = add([
      text("ENTER: PLAY (10 COINS)   H: HELP", { size: 14 }),
      pos(450, 515),
      anchor("center"),
      color(255, 214, 102),
      z(100),
    ]);
    
    // rand placement of blind boxes, but never too close to another box
    const BOX_COUNT = 12; // how many boxes in the machine
    const MIN_GAP = 18; // closest two boxes can be
    const boxSpots = []; // where boxes have been placed so far
    for (let i = 0; i < BOX_COUNT; i++) {
      let spot = vec2(rand(383, 557), FLOOR - rand(0, 45));
      // try new random spots until it isn't too close to another box
      for (let tries = 0; tries < 50; tries++) {
        const tooClose = boxSpots.some((b) => b.dist(spot) < MIN_GAP);
        if (!tooClose) break;
        spot = vec2(rand(383, 557), FLOOR - rand(0, 45));
      }
      boxSpots.push(spot);
      add([
        sprite("claw_box"),
        pos(spot),
        anchor("bot"),
        scale(0.6),
        area(),
        "box"
      ]);
    }
    // the claw of the machine, frame 0 = open, framw 1 = close
    const claw = add([
      sprite("claw", { frame: 0 }),
      pos(400, RAIL_Y),
      anchor("top"),
      scale(0.6),
    ]);
    // claw moves left or right
    onButtonDown("moveLeft", () => {
      if (mode === "move" && !helpOpen) {
        claw.move(-SPEED, 0)
      }
    });
    onButtonDown("moveRight", () => {
      if (mode === "move" && !helpOpen) {
        claw.move(SPEED, 0)
      }
    });
    // to drop the claw
    function drop_claw () {
      mode = "down";
      playSound("clawDrop");
      claw.play("drop", { onEnd: () => wait(0.1, tryGrab) });
    }
    // tries to grab a box
    function tryGrab () {
      claw_tries++;

      const under = get("box")
        .filter((b) => Math.abs(b.pos.x - claw.pos.x) < 32)
        .sort((a, b) => a.pos.y - b.pos.y);

      if (claw_tries > 1 && under.length > 0 && rand() < 0.5) {
        grabbed = under[0];
        grabStartY = grabbed.pos.y;
      }
      playSound("clawGrab");
      claw.play("grab", { onEnd: () => wait(0.1, rise_claw) });
    }
    
    // rises with picked boxes
    function rise_claw () {
      mode = "up";
      claw.play("rise", {
        onEnd: () => {
          if (grabbed) {
            mode = "return";
          } else {
            claw.frame = 0;
            playSound("clawMiss");
            if (drops_left > 0) {
              mode = "move"; // try again, same turn
            } else {
              mode = "idle"; // turn over, pay to play again
              infoText.text = "ENTER: PLAY (10 COINS)   H: HELP";
            }
          }
        }
      });
    }

    function release () {
      dropped = grabbed; // remember picked box
      grabbed = null; // has not grabbed anything yet
      claw.frame = 0; // open the claw
      mode = "drop"; // box is dropping
      won_boxes++;
    }

    // limits claw to left and right wall of machine
    onUpdate(() => {
      claw.pos.x = clamp(claw.pos.x, LEFT_WALL, RIGHT_WALL);

      // hum only while the player is steering
      const steering = mode === "move" && !helpOpen &&
        (isButtonDown("moveLeft") || isButtonDown("moveRight"));
      if (steering && !moveSound) {
        moveSound = playSound("clawMove", { loop: true, volume: 0.6 });
      } else if (!steering) {
        stopMoveSound();
      }

      if (mode === "return") {
        claw.move(-SPEED, 0);
        if (claw.pos.x <= CHUTE) {
          release();
        }
      } else if (mode === "drop") {
        dropped.move(0, 300); // box falls down
        if (dropped.pos.y >= FLOOR + 10) { // box reaches the chute
          destroy(dropped);
          mode = "done"; // only runs once
          playSound("prizeDrop");

          add([
            sprite("claw_box"),
            pos(387, 450),
            anchor("bot"),
            scale(0.6)
          ]);

          let prize = choose(SKINS);
          if (won_boxes > 2 && rand() < 0.08) { // golden duck: after 3 boxes, about 1 in 12
            prize = "golden_duck";
          }
          wait(0.6, () => go("blind-box-reveal", prize));
        }
      }

      // box rises with the claw, then rides at carry height
       if (grabbed && mode === "up") {
        grabbed.pos.x = claw.pos.x;
        grabbed.pos.y = map(claw.frame, 11, 17, grabStartY, CARRY_Y);
      } else if (grabbed && mode === "return") {
        grabbed.pos = vec2(claw.pos.x, CARRY_Y);
      }
    });
    
    // pays for a turn, then drops the claw
    function claw_button () {
      if (helpOpen) {
        hideHelp(); // close the pop-up first
        return;
      }
      // pay once for 2 drops
      if (mode === "idle") {
        if (coins < CLAW_COST) {
          infoText.text = "NOT ENOUGH COINS";
          return;
        }
        coins -= CLAW_COST;
        playSound("coinInsert");
        coinText.text = "COINS: " + coins;
        drops_left = DROPS_PER_TURN;
        mode = "move";
        infoText.text = "DROPS LEFT: " + drops_left;
        return;
      }
      // dropping the claw during a turn
      if (mode === "move") {
        drops_left--;
        infoText.text = "DROPS LEFT: " + drops_left;
        drop_claw();
      }
    }

    onButtonPress("enter", claw_button);
    onButtonPress("moveDown", claw_button); // down arrow / d-pad down

    // back to the lobby with escape or the controller (or close the pop-up)
    onButtonPress("back", () => {
      if (helpOpen) {
        hideHelp();
        return;
      }
      leaveClaw();
    });

    // BACK and HELP buttons on screen, H key toggles the pop-up
    makeButton("BACK", 75, 515, 110, 32, rgb(60, 60, 120), () => {
      if (!helpOpen) leaveClaw();
    });
    makeButton("HELP", 825, 515, 110, 32, rgb(60, 60, 120), () => {
      if (!helpOpen) clawHelp();
    });
    onButtonPress("help", () => {
      if (helpOpen) hideHelp(); else clawHelp();
    });

    // B / L2 opens the collection book, and back returns here
    onButtonPress("book", () => {
      if (helpOpen || (mode !== "idle" && mode !== "move")) return; // not mid-drop
      stopMoveSound();
      go("collection", 0, "claw-machine-scene");
    });

    // the pop-up opens by itself the first time
    if (!seenClawHelp) {
      seenClawHelp = true;
      clawHelp();
    }
  });
  // reveal of the blind box
  scene("blind-box-reveal", (prize) => {
    // blind box sprite before opening
    const box = add([
      sprite("blind_box"),
      pos(450, 250),
      anchor("center"),
      scale(0.7)
    ]);
    // instructions text messages
    const instText = add([
      text("PRESS SPACE TO OPEN", {size:14}),
      pos(450, 525),
      anchor("center"),
      color(255, 214, 102),
    ]);
    
    let opened = false // if the box has been opened or not
    
    onButtonPress("enter", () => {
      if (opened) {
        return; // can only open the box once
      }
      opened = true; // marking it open 
      playSound("boxOpen");
      // get rid of the box to show aquired skins
      destroy(box);
      add([
        sprite(prize),
        pos(450, 250),
        anchor("center"),
        scale(cardScale(prize, 0.8)),
      ]);
      // if the opened skin is golden give bonus coins
      if (prize === "golden_duck") {
        coins += 30;
        wait(0.3, () => playSound("goldenDuck"));
        instText.text = "RARE! +30 COINS E: EQUIP   S: SAVE TO COLLECTION";
      } else {
        wait(0.3, () => playSound("skinReveal"));
        instText.text = "E: EQUIP   S: SAVE TO COLLECTION";
      }
    });
    
    // e to equip the skin
    onButtonPress("equip", () => {
      if (!opened) {
        return; // only after opening
      } 
      collection.push(prize); // save it 
      equipped = prize;
      playSound("equipClick");
      go("claw-machine-scene");
    });

    // c just saves the skin
    onButtonPress("save", () => {
      if (!opened) {
        return; // only after opening
      } 
       collection.push(prize); // save it
      const n = collection.length - 1; // the new card's spot
      go("collection", n + 1, "claw-machine-scene");
    });
   });
// collection of saved skins
  scene ("collection", (start_spot = 0, returnTo = "lobby") => {
    const LEFT_SLOT = vec2(251, 267); // left sleeve postion
    const RIGHT_SLOT = vec2(577, 267); // right sleeve postion
    const MAX_CARDS = 15; // sleeves in the book
    const BACK_COVER = MAX_CARDS + 1; // spot after the last sleeve
    // spots: 0 = front cover, 1-15 = sleeves, 16 = back cover
    let spot = clamp(start_spot, 0, BACK_COVER);
    let cards = [];
    let highlight = null; // glow behind the picked sleeve
    
    // the card holder book
    const book = add([
      sprite("card_holder", {frame: 0}),
      pos(center()),
      anchor("center"),
      scale(1.1)
    ]);
    // instructions/controls text
    const infoText = add([
      text("", {size: 12}),
      pos(450, 525),
      anchor("center"),
      color(255, 214, 102)
    ]);

    // coins, so the player can see what selling gives them
    const coinText = add([
      text("COINS: " + coins, {size: 16}),
      pos(20, 20),
      color(255, 214, 102)
    ]);

    // how much a skin sells for
    function sell_price(skin) {
      if (skin === "golden_duck") {
        return GOLDEN_SELL_PRICE;
      }
      return SELL_PRICE;
    }

    // a skin can be sold only if there's another copy left (never the default duck)
    function can_sell(skin) {
      const copies = collection.filter((c) => c === skin).length;
      return skin !== "default_duck" && copies > 1;
    }
    
    // which page a sleeve is on
    function page_of(i) {
      if (i === 0) {
        return 1; // first page has one sleeve
      }
      return Math.floor((i + 3) / 2);
    }
    
    // which side a sleeve is on
    function slot_of(i) {
      if (i === 0 || i % 2 === 0) {
        return RIGHT_SLOT;
      }
      return LEFT_SLOT;
    }
    
    //puts save card in sleeve, skips sleeve is occupied
    function place_card(i, spot) {
      if (i >= collection.length) {
        return;
      }
      cards.push(add([
        sprite(collection[i]),
        pos(spot),
        anchor("center"),
        scale(cardScale(collection[i], 0.5)),
        z(2)
      ]));
    }
    
    // shows the page for the current spot
    function show_page() {
      cards.forEach((c) => destroy(c)); // clears old page cards
      cards = [];
      if (highlight) {
        destroy(highlight);
        highlight = null;
      }
      
      // front cover
      if (spot === 0) {
        book.frame = 0;
        infoText.text = "RIGHT: OPEN   ESC: BACK";
        return;
      }
      
      // back cover
      if (spot === BACK_COVER) {
        book.frame = 9;
        infoText.text = "LEFT: TURN BACK   ESC: BACK";
        return;
      }
      
      // a sleeve page
      const slot = spot - 1;
      const page = page_of(slot);
      book.frame = page;
      
      // glow behind the picked sleeve
      highlight = add([
        rect(214, 294),
        pos(slot_of(slot)),
        anchor("center"),
        color(255, 214, 102),
        z(1)
      ]);

      if (page === 1) place_card(0, RIGHT_SLOT); // first page has one sleeve
      if (page >= 2 && page <= 8) { // spreads have two sleeves
        place_card(2 * page - 3, LEFT_SLOT);
        place_card(2 * page - 2, RIGHT_SLOT);
      }
      
      // empty sleeve
      if (slot >= collection.length) {
        infoText.text = "EMPTY   LEFT/RIGHT: CHOOSE   ESC: BACK";
        return;
      }
      
      // tells the player if the picked card is already being worn
      let worn = collection[slot] === equipped;
      if (!equipped && collection[slot] === "default_duck") {
        worn = true;
      }
      let sellText = "";
      if (can_sell(collection[slot])) {
        sellText = "   X: SELL +" + sell_price(collection[slot]);
      }
      if (worn) {
        infoText.text = "EQUIPPED!   LEFT/RIGHT: CHOOSE" + sellText + "   ESC: BACK";
      } else {
        infoText.text = "LEFT/RIGHT: CHOOSE   E: EQUIP" + sellText + "   ESC: BACK";
      }
    }
    
    // next spot
    onButtonPress("moveRight", () => {
      if (spot < BACK_COVER) {
        const before = book.frame;
        spot++;
        show_page();
        if (book.frame !== before) playSound("pageFlip"); // only when the page turns
      }
    });
 
    // previous spot
    onButtonPress("moveLeft", () => {
      if (spot > 0) {
        const before = book.frame;
        spot--;
        show_page();
        if (book.frame !== before) playSound("pageFlip"); // only when the page turns
      }
    });
    
    // wear the picked card's skin
    onButtonPress("equip", () => {
      const slot = spot - 1;
      if (spot === 0 || spot === BACK_COVER || slot >= collection.length) {
        return; // nothing to equip here
      }
      equipped = collection[slot];
      playSound("equipClick");
      show_page();
    });

    // sell the picked card if it's a duplicate
    onButtonPress("sell", () => {
      const slot = spot - 1;
      if (spot === 0 || spot === BACK_COVER || slot >= collection.length) {
        return; // nothing to sell here
      }
      const skin = collection[slot];
      if (!can_sell(skin)) {
        return; // only duplicates can be sold
      }
      collection.splice(slot, 1); // remove this copy, the cards after it move up
      coins += sell_price(skin);
      coinText.text = "COINS: " + coins;
      playSound("coinInsert");
      show_page();
    });
 
    // back to wherever the book was opened from (lobby or claw machine)
    onButtonPress("back", () => go(returnTo));
 
    show_page();
  });
  
   
  scene("duckman-machine-scene", () => {
    setGravity(1600);
    
    const pipeOpen = 240;
    const pipeMin = 60;
    const jumpForce = 600;
    const speed = 160;
    const ceiling = -60;
    
   function duckmanHelp () { 
     showHelp(DUCKMAN_HELP, 
    []);}
    
    add([
    rect(width(), height()),
    pos(0, 0),
    color(110, 200, 255),
    fixed(),
    z(-10),
    ]);
    
    // sun
    add([
      circle(50),
      pos(width() - 120, 100),
      anchor("center"),
      color(255, 214, 102),
      fixed(),
      z(-9),
    ]);
    
    add([
  text("H/R on controller: HELP", { size: 12 }),
  pos(20, 20),
  color(255, 255, 255),
  fixed(),
  z(1000),
]);
    loadSound("hit","sounds/downer_noise.mp3")
    loadSound("collect","sounds/coin.mp3")
    
     helpOpen = false;   // start with the pop-up closed

  onButtonPress("help", () => {
    if (helpOpen) hideHelp(); else duckmanHelp();
  });
    
    let score = 0;

    // display score
    const scoreLabel = add([
      text(score.toString(), {size: 45}),
      anchor("center"),
      pos(width() / 2, 80),
      fixed(),
      z(1000),
    ]);

    function addScore () {
      score++;
      scoreLabel.text = score.toString();
    }
    
    //adds duck
    const skin = equipped ? SKIN_SPRITES[equipped] : "duck";
    
    const duck = add([
      sprite(skin, { frame: 17 }),
      pos(width() / 4, 0),
      scale(0.95),
      area({ isSensor: true}),
      body(),
    ]);

    // check for fall 
    duck.onUpdate(() => {
  if (helpOpen) {
    duck.vel = vec2(0, 0);   // hold the duck in place
    return;
  }
  if (duck.pos.y >= height() || duck.pos.y <= ceiling) {
    go("lose", score);
  }
});

    // jump 
    let flapSound;

    onButtonPress("enter", () => {
  if (helpOpen) { hideHelp(); return; }
  duck.jump(jumpForce);
  if (flapSound) flapSound.stop();
    flapSound = play("flap");
    });
    
    // calculate pipe positions
    let prevPipeH1 = center().y - pipeOpen / 2;
    
    function spawnPipe () {
        const h1 = prevPipeH1 = (() => {
        const pipeMax = height() - pipeMin -  pipeOpen;
        const low = Math.max(pipeMin, prevPipeH1 -  pipeOpen * 1.2);
        const high = Math.min(pipeMax, prevPipeH1 +  pipeOpen * 1.2);
        return rand(low, high);
      })();
      
      const h2 = height() - h1 -  pipeOpen;
  
      const makePipe = (posY, h) => [
        pos(width(), posY),
        rect(64, h),
        color(rgb(111, 0, 148)),
        outline(4),
        area({isSensor: true }),
        move(LEFT, speed),
        offscreen({ destroy: true}),
        "pipe",
      ];

      // add top pipe
      add(makePipe(0, h1));

      // add bottom pipe
      add([
        ...makePipe(h1 + pipeOpen, h2),
        {passed: false},
      ]);
    }

    duck.onCollide("pipe", () => { 
      if (flapSound) flapSound.stop();
      play("hit");
      go("lose", score);
    });

  //score mechansim
    onUpdate("pipe", (p) => {
      if (p.pos.x + p.width <= duck.pos.x && p.passed === false) {
        addScore();
        p.passed = true;
      }
    });
    
     duck.onCollide("flower", (flower) => {
        score += 2;
        destroy(flower);
        scoreLabel.text = score.toString();
       playSound("collect");
    });

    // back to the lobby
    onButtonPress("back", () => go("lobby"));

    // spawn pipe
    loop(2, spawnPipe);
    

     // spawn flowers
    loop(3.5, () => {
    const x = width() + 24;
     const y = rand(height() / 2 - 100, height() / 2 + 100);

    add([
        sprite("flower"),
        pos(x, y),
        scale(0.4),
        anchor("center"),
        area(),
        move(LEFT, speed),
        offscreen({ destroy: true }),
        "flower",
    ]);
  
});
    
    });
  
  scene("lose", (score) => {
    coins += score;  
    add([
      sprite("duck", { frame: 16 }),
      pos(width() / 2, height() / 2 - 108),
      scale(3),
      anchor("center"),
    ]);

    // display score
    add([
      text(score),
      pos(width() / 2, height() / 2 + 108),
      scale(3),
      anchor("center"),
    ]);
    
    //coins
    add([
    text("+" + score + " COINS" + "                                   COINS TOTAL: " + coins, { size: 16 }),
    pos(width() / 2, height() / 2 + 170),
    anchor("center"),
    color(255, 214, 102),
  ]);

    //play again
    add([
      text("press space to play again, or escape to leave"),
      pos(width() / 2, height() / 2 + 40),
      scale(0.8),
      anchor("center"),
    ]);
    
      wait(0.2, () => {
      onButtonPress("enter", () => go("duckman-machine-scene"));
      onButtonPress("back", () => go("lobby"));
    });


  }); 

  go("start"); 

}