// Mumbai Mafia: Underworld Chronicles - Game Engine
// Built using Sencha Ext JS 6.0.0 Classic

// Global game state namespace
window.MumbaiMafia = {
  state: {
    character: {
      name: 'Nidhun',
      role: 'Bhai',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80'
    },
    stats: {
      level: 1,
      respect: 15,
      cash: 25000,
      health: 100,
      maxHealth: 100,
      energy: 100,
      maxEnergy: 100
    },
    equippedWeapon: 'Fists',
    weaponsDamage: {
      'Fists': 5,
      'Chopper': 15,
      'Colt Pistol': 35,
      'AK-47': 75
    },
    inventory: {
      weapons: ['Fists'],
      items: {
        'chai': 2,
        'firstaid': 1
      }
    }
  },

  // State update handlers
  updateUI: function() {
    // Update player statistics text & gauges
    const s = this.state.stats;
    const c = this.state.character;

    // Update Dashboard Player Card
    const nameEl = document.getElementById('dash-player-name');
    if (nameEl) nameEl.innerHTML = c.name;
    const roleEl = document.getElementById('dash-player-role');
    if (roleEl) roleEl.innerHTML = `${c.role} (Level ${s.level})`;
    const avatarEl = document.getElementById('dash-player-avatar');
    if (avatarEl) avatarEl.src = c.avatar;

    // Update Global Quick Stats
    const qName = document.getElementById('quick-stat-name');
    if (qName) qName.innerHTML = `${c.name} [Lvl ${s.level} ${c.role}]`;

    // Stats Widgets Values
    const cashEl = document.getElementById('stat-cash');
    if (cashEl) cashEl.innerHTML = `₹${s.cash.toLocaleString('en-IN')}`;
    const respectEl = document.getElementById('stat-respect');
    if (respectEl) respectEl.innerHTML = `${s.respect}`;

    // Health Bar
    const hpBar = document.getElementById('health-bar-fill');
    const hpTxt = document.getElementById('health-bar-text');
    if (hpBar) hpBar.style.width = `${(s.health / s.maxHealth) * 100}%`;
    if (hpTxt) hpTxt.innerHTML = `${s.health}/${s.maxHealth} HP`;

    // Energy Bar
    const epBar = document.getElementById('energy-bar-fill');
    const epTxt = document.getElementById('energy-bar-text');
    if (epBar) epBar.style.width = `${(s.energy / s.maxEnergy) * 100}%`;
    if (epTxt) epTxt.innerHTML = `${s.energy}/${s.maxEnergy} EP`;

    // Update Equipped weapon
    const weaponEl = document.getElementById('stat-weapon');
    if (weaponEl) weaponEl.innerHTML = this.state.equippedWeapon;

    // Update Fight Panel Player Stats
    const fPlayerHp = document.getElementById('fight-player-hp-fill');
    const fPlayerHpTxt = document.getElementById('fight-player-hp-txt');
    if (fPlayerHp) fPlayerHp.style.width = `${(s.health / s.maxHealth) * 100}%`;
    if (fPlayerHpTxt) fPlayerHpTxt.innerHTML = `${s.health}/${s.maxHealth} HP`;

    // Refresh Inventory Grid and Consumables Count
    const chaiCountEl = document.getElementById('inv-chai-count');
    if (chaiCountEl) chaiCountEl.innerHTML = this.state.inventory.items.chai;
    const faCountEl = document.getElementById('inv-fa-count');
    if (faCountEl) faCountEl.innerHTML = this.state.inventory.items.firstaid;

    // Refresh grid store if loaded
    const invGrid = Ext.getCmp('inventory-grid-id');
    if (invGrid && invGrid.getStore()) {
      invGrid.getStore().reload();
    }
  },

  logCombat: function(msg, type) {
    const feed = document.getElementById('combat-feed-box');
    if (!feed) return;
    const time = new Date().toLocaleTimeString();
    let rowClass = 'combat-log-system';
    if (type === 'player') rowClass = 'combat-log-player';
    else if (type === 'enemy') rowClass = 'combat-log-enemy';
    
    feed.innerHTML += `<div class="combat-log-row"><span class="combat-log-time">[${time}]</span><span class="${rowClass}">${msg}</span></div>`;
    feed.scrollTop = feed.scrollHeight;
  }
};

// Ext JS Application Start
Ext.application({
  name: 'MumbaiMafiaApp',
  
  launch: function() {
    // Initialize Cordova triggers
    if (window.cordova) {
      document.addEventListener('deviceready', () => {
        this.buildUI();
      });
    } else {
      this.buildUI();
    }
  },

  buildUI: function() {
    // Pre-populate global shops and inventory stores
    const shopStore = Ext.create('Ext.data.Store', {
      fields: ['id', 'name', 'type', 'effect', 'cost', 'icon'],
      data: [
        { id: 'item_chopper', name: 'Chopper (Knife)', type: 'weapon', effect: 'Damage +15', cost: 5000, icon: 'fa-knife-kitchen' },
        { id: 'item_pistol', name: 'Colt Pistol', type: 'weapon', effect: 'Damage +35', cost: 25000, icon: 'fa-gun' },
        { id: 'item_ak47', name: 'AK-47 Rifle', type: 'weapon', effect: 'Damage +75', cost: 150000, icon: 'fa-crosshairs' },
        { id: 'item_chai', name: 'Cutting Chai', type: 'consumable', effect: 'Energy +30', cost: 500, icon: 'fa-mug-hot' },
        { id: 'item_firstaid', name: 'First Aid Kit', type: 'consumable', effect: 'Health +50', cost: 1500, icon: 'fa-suitcase-medical' }
      ]
    });

    const inventoryStore = Ext.create('Ext.data.Store', {
      fields: ['name', 'type', 'effect', 'equipped'],
      proxy: {
        type: 'memory',
        reader: { type: 'json' }
      },
      getData: function() {
        const weapons = MumbaiMafia.state.inventory.weapons;
        const currentEquipped = MumbaiMafia.state.equippedWeapon;
        return weapons.map(w => {
          let effect = 'Damage +5';
          if (w === 'Chopper') effect = 'Damage +15';
          else if (w === 'Colt Pistol') effect = 'Damage +35';
          else if (w === 'AK-47') effect = 'Damage +75';
          return {
            name: w,
            type: 'Weapon',
            effect: effect,
            equipped: w === currentEquipped ? 'EQUIPPED' : 'NOT EQUIPPED'
          };
        });
      }
    });

    // Territory Store definition
    const territoryStore = Ext.create('Ext.data.Store', {
      fields: ['id', 'name', 'desc', 'energyCost', 'cashReward', 'respectReward', 'claimed'],
      data: [
        { id: 't_dharavi', name: 'Dharavi Slums', desc: 'Run protection rackets in the local workshops.', energyCost: 15, cashReward: 4500, respectReward: 5, claimed: false },
        { id: 't_chor', name: 'Chor Bazaar', desc: 'Smuggle and sell stolen auto parts and antiques.', energyCost: 25, cashReward: 12000, respectReward: 12, claimed: false },
        { id: 't_colaba', name: 'Colaba Causeway', desc: 'Run high-end gambling dens and extort tourist bars.', energyCost: 40, cashReward: 35000, respectReward: 25, claimed: false },
        { id: 't_bandra', name: 'Bandra Seaside', desc: 'Extort Bollywood producers and film studios.', energyCost: 60, cashReward: 95000, respectReward: 50, claimed: false }
      ]
    });

    // Combat rival definition
    const rivals = [
      { id: 'r_rajan', name: 'Chhota Rajan (Level 1)', title: 'Slum Lord', hp: 80, maxHp: 80, attack: 8, defense: 4, cashReward: 8000, respectReward: 10, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80' },
      { id: 'r_lala', name: 'Karim Lala (Level 5)', title: 'Pathan Syndicate Boss', hp: 200, maxHp: 200, attack: 22, defense: 12, cashReward: 40000, respectReward: 30, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80' },
      { id: 'r_boss', name: 'Varadarajan (Boss)', title: 'Dockyard Smuggling Kingpin', hp: 500, maxHp: 500, attack: 45, defense: 25, cashReward: 250000, respectReward: 100, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80' }
    ];

    let activeRival = rivals[0];
    let rivalCurrentHp = activeRival.hp;

    // Root Viewport containing everything
    const mainViewport = Ext.create('Ext.container.Viewport', {
      layout: 'card',
      activeItem: 0,
      id: 'main-game-viewport',
      items: [
        // SCREEN 1: IMMERSIVE LOGIN & CHARACTER SELECTION
        {
          xtype: 'panel',
          bodyPadding: 20,
          scrollable: true,
          layout: {
            type: 'vbox',
            align: 'stretch',
            pack: 'center'
          },
          items: [
            {
              xtype: 'component',
              html: `
                <h1 class="mafia-title">Mumbai Mafia</h1>
                <p class="mafia-subtitle">Underworld Chronicles</p>
              `
            },
            {
              xtype: 'container',
              layout: {
                type: 'hbox',
                align: 'stretch',
                pack: 'center'
              },
              margin: '0 0 30 0',
              defaults: {
                flex: 1,
                margin: '0 10 0 10'
              },
              items: [
                // Character 1
                {
                  xtype: 'panel',
                  html: `
                    <div id="card-bhai" class="char-card selected" onclick="selectGangster('Bhai', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80')">
                      <div class="char-avatar-large">
                        <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80">
                      </div>
                      <div class="char-name">Bhai (The Don)</div>
                      <div class="char-role">Syndicate Leader</div>
                      <div class="char-stat-list">
                        <div class="char-stat-row"><span>Attack</span><span style="color:var(--primary-red)">★★★★☆</span></div>
                        <div class="char-stat-row"><span>Defense</span><span style="color:var(--gold)">★★★★★</span></div>
                        <div class="char-stat-row"><span>Wealth</span><span style="color:var(--green-success)">★★★★☆</span></div>
                      </div>
                    </div>
                  `
                },
                // Character 2
                {
                  xtype: 'panel',
                  html: `
                    <div id="card-shooter" class="char-card" onclick="selectGangster('Shooter', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80')">
                      <div class="char-avatar-large">
                        <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80">
                      </div>
                      <div class="char-name">Shooter (Hitman)</div>
                      <div class="char-role">Sharp Shooter</div>
                      <div class="char-stat-list">
                        <div class="char-stat-row"><span>Attack</span><span style="color:var(--primary-red)">★★★★★</span></div>
                        <div class="char-stat-row"><span>Defense</span><span style="color:var(--gold)">★★★☆☆</span></div>
                        <div class="char-stat-row"><span>Wealth</span><span style="color:var(--green-success)">★★★☆☆</span></div>
                      </div>
                    </div>
                  `
                },
                // Character 3
                {
                  xtype: 'panel',
                  html: `
                    <div id="card-queen" class="char-card" onclick="selectGangster('Madam', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80')">
                      <div class="char-avatar-large">
                        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80">
                      </div>
                      <div class="char-name">Madam (The Queen)</div>
                      <div class="char-role">Syndicate Queen</div>
                      <div class="char-stat-list">
                        <div class="char-stat-row"><span>Attack</span><span style="color:var(--primary-red)">★★★☆☆</span></div>
                        <div class="char-stat-row"><span>Defense</span><span style="color:var(--gold)">★★★★☆</span></div>
                        <div class="char-stat-row"><span>Wealth</span><span style="color:var(--green-success)">★★★★★</span></div>
                      </div>
                    </div>
                  `
                }
              ]
            },
            {
              xtype: 'form',
              id: 'login-form',
              width: 400,
              alignSelf: 'center',
              bodyPadding: 20,
              style: 'background: rgba(20,24,33,0.85); border-radius: 8px; border: 1px solid var(--border-color)',
              items: [
                {
                  xtype: 'textfield',
                  name: 'gangsterName',
                  fieldLabel: 'Gangster Name',
                  allowBlank: false,
                  emptyText: 'Enter your alias...',
                  value: 'Nidhun',
                  labelAlign: 'top',
                  width: '100%',
                  style: 'margin-bottom: 20px'
                },
                {
                  xtype: 'button',
                  text: 'Claim Underworld Throne',
                  cls: 'mafia-btn-primary',
                  width: '100%',
                  height: 45,
                  handler: function() {
                    const form = Ext.getCmp('login-form').getForm();
                    if (form.isValid()) {
                      const values = form.getValues();
                      MumbaiMafia.state.character.name = values.gangsterName;
                      
                      // Trigger card layout transition
                      Ext.getCmp('main-game-viewport').setActiveItem(1);
                      
                      // Update UI stats
                      MumbaiMafia.updateUI();
                      
                      // Log standard entry
                      MumbaiMafia.logCombat(`Mafia boss ${values.gangsterName} has claimed the Mumbai underworld throne!`, 'system');
                    }
                  }
                }
              ]
            }
          ]
        },

        // SCREEN 2: MAIN GAME DASHBOARD & SIDEBAR LAYOUT
        {
          xtype: 'panel',
          layout: 'border',
          id: 'dashboard-frame',
          items: [
            // Top Ribbon Profile & Stats Header
            {
              xtype: 'panel',
              region: 'north',
              height: 70,
              bodyPadding: '10 20',
              layout: 'hbox',
              style: 'border-bottom: 2px solid var(--primary-red) !important',
              items: [
                {
                  xtype: 'component',
                  html: `
                    <div style="display:flex; align-items:center; gap:12px;">
                      <i class="fa-solid fa-crown" style="color:var(--gold); font-size:24px; filter:drop-shadow(0 0 5px var(--gold-glow))"></i>
                      <div class="mafia-title-small">MUMBAI MAFIA</div>
                    </div>
                  `
                },
                { xtype: 'tbspacer', flex: 1 },
                // Quick global stats
                {
                  xtype: 'component',
                  id: 'quick-stats-container',
                  html: `
                    <div style="display:flex; align-items:center; gap:25px;">
                      <div style="font-size:12px; text-transform:uppercase; color:var(--text-muted)">
                        Active Don: <span id="quick-stat-name" style="color:var(--gold); font-weight:700">Nidhun [Lvl 1 Bhai]</span>
                      </div>
                      <div style="display:flex; align-items:center; gap:5px;">
                        <i class="fa-solid fa-gun" style="color:var(--text-muted)"></i>
                        <span id="stat-weapon" style="font-weight:700; color:#fff; font-size:12px">Fists</span>
                      </div>
                    </div>
                  `
                }
              ]
            },

            // Navigation Tabs (Left Sidebar Panel)
            {
              xtype: 'tabpanel',
              region: 'center',
              tabPosition: 'left',
              id: 'game-tabs',
              tabRotation: 0,
              tabWidth: 150,
              items: [
                // TAB 1: PLAYER DASHBOARD
                {
                  title: '<i class="fa-solid fa-house" style="margin-right:8px;"></i> Dashboard',
                  layout: 'border',
                  bodyPadding: 20,
                  id: 'tab-dashboard',
                  items: [
                    // Center content: Profile card, Statistics, Actions
                    {
                      xtype: 'panel',
                      region: 'center',
                      layout: 'vbox',
                      scrollable: true,
                      defaults: { width: '100%', margin: '0 0 20 0' },
                      items: [
                        // Core Don Info Card
                        {
                          xtype: 'component',
                          html: `
                            <div class="avatar-card">
                              <div class="avatar-img-container">
                                <img id="dash-player-avatar" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80">
                              </div>
                              <div class="profile-info">
                                <h3 id="dash-player-name">Nidhun</h3>
                                <p id="dash-player-role" style="color:var(--gold); text-transform:uppercase; font-weight:600">Bhai (Level 1)</p>
                                <p style="margin-top:4px;">Underworld Syndicate Boss of Central Mumbai</p>
                              </div>
                            </div>
                          `
                        },

                        // Statistics Grid Widget Row
                        {
                          xtype: 'container',
                          layout: 'hbox',
                          defaults: { flex: 1, margin: '0 10 0 10' },
                          items: [
                            {
                              xtype: 'component',
                              html: `
                                <div class="stat-widget">
                                  <div class="stat-lbl">Underworld Cash</div>
                                  <div id="stat-cash" class="stat-val gold">₹25,000</div>
                                </div>
                              `
                            },
                            {
                              xtype: 'component',
                              html: `
                                <div class="stat-widget">
                                  <div class="stat-lbl">Underworld Respect</div>
                                  <div id="stat-respect" class="stat-val red">15</div>
                                </div>
                              `
                            }
                          ]
                        },

                        // Health Progress Gauge Panel
                        {
                          xtype: 'panel',
                          bodyPadding: 15,
                          title: '<i class="fa-solid fa-heart" style="color:var(--primary-red)"></i> Gangster Health (HP)',
                          style: 'background:rgba(20,24,33,0.7);',
                          html: `
                            <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:12px; font-weight:600">
                              <span>Physical Condition</span>
                              <span id="health-bar-text">100/100 HP</span>
                            </div>
                            <div class="progress-bar-outer">
                              <div id="health-bar-fill" class="progress-bar-inner progress-health" style="width:100%"></div>
                            </div>
                          `
                        },

                        // Energy Progress Gauge Panel
                        {
                          xtype: 'panel',
                          bodyPadding: 15,
                          title: '<i class="fa-solid fa-bolt" style="color:var(--gold)"></i> Crime Energy (EP)',
                          style: 'background:rgba(20,24,33,0.7);',
                          html: `
                            <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:12px; font-weight:600">
                              <span>Energy for Operations</span>
                              <span id="energy-bar-text">100/100 EP</span>
                            </div>
                            <div class="progress-bar-outer">
                              <div id="energy-bar-fill" class="progress-bar-inner progress-energy" style="width:100%"></div>
                            </div>
                          `
                        },

                        // Dashboard Actions Panel
                        {
                          xtype: 'container',
                          layout: 'hbox',
                          defaults: { flex: 1, margin: '0 10 0 10' },
                          items: [
                            {
                              xtype: 'button',
                              text: '<i class="fa-solid fa-gun" style="margin-right:8px;"></i> Quick Crime',
                              cls: 'mafia-btn-primary',
                              height: 45,
                              handler: function() {
                                const s = MumbaiMafia.state.stats;
                                if (s.energy < 10) {
                                  Ext.Msg.alert('No Energy', 'You need at least 10 Energy (EP) to commit quick street crimes! Go rest.');
                                  return;
                                }
                                s.energy -= 10;
                                const payout = Math.floor(Math.random() * 3000) + 1000;
                                s.cash += payout;
                                s.respect += 2;
                                MumbaiMafia.updateUI();
                                
                                MumbaiMafia.logCombat(`Committed mugging at CST Station. Stole ₹${payout.toLocaleString('en-IN')}! (-10 EP, +2 Respect)`, 'player');
                              }
                            },
                            {
                              xtype: 'button',
                              text: '<i class="fa-solid fa-bed" style="margin-right:8px;"></i> Rest/Sleep (Restore EP)',
                              cls: 'mafia-btn-gold',
                              height: 45,
                              handler: function() {
                                const s = MumbaiMafia.state.stats;
                                if (s.energy >= s.maxEnergy) {
                                  Ext.Msg.alert('Fully Energized', 'You are already fully energized and ready for crime!');
                                  return;
                                }
                                s.energy = s.maxEnergy;
                                s.health = s.maxHealth;
                                MumbaiMafia.updateUI();
                                
                                MumbaiMafia.logCombat(`Spent the night at a secure safehouse in Colaba. Fully restored Health and Energy!`, 'system');
                              }
                            }
                          ]
                        }
                      ]
                    },
                    // East content: News/Crime Ticker Log
                    {
                      xtype: 'panel',
                      region: 'east',
                      width: 250,
                      layout: 'fit',
                      title: '<i class="fa-solid fa-terminal"></i> Underworld Console',
                      margin: '0 0 0 15',
                      items: [
                        {
                          xtype: 'component',
                          autoEl: 'div',
                          id: 'combat-feed-box',
                          cls: 'combat-feed-box',
                          html: '<div class="combat-log-row"><span class="combat-log-time">[00:00:00]</span><span class="combat-log-system">Underworld console initialized.</span></div>'
                        }
                      ]
                    }
                  ]
                },

                // TAB 2: FIGHT CLUB (COMBAT ARENA)
                {
                  title: '<i class="fa-solid fa-hand-fist" style="margin-right:8px;"></i> Fight Club',
                  layout: 'border',
                  bodyPadding: 20,
                  id: 'tab-fight',
                  items: [
                    // West content: Choose Rival list
                    {
                      xtype: 'grid',
                      region: 'west',
                      width: 280,
                      title: 'Choose Rival',
                      store: Ext.create('Ext.data.Store', {
                        fields: ['id', 'name', 'title'],
                        data: rivals
                      }),
                      columns: [
                        { text: 'Rival Gang Leader', dataIndex: 'name', flex: 1, renderer: (v, meta, r) => `<b>${r.data.name}</b><br><span style="font-size:10px;color:var(--gold);text-transform:uppercase">${r.data.title}</span>` }
                      ],
                      listeners: {
                        select: function(grid, record) {
                          activeRival = record.data;
                          rivalCurrentHp = activeRival.hp;
                          
                          // Update Matchup Layout HTML
                          const rName = document.getElementById('fight-rival-name');
                          const rTitle = document.getElementById('fight-rival-title');
                          const rImg = document.getElementById('fight-rival-avatar');
                          
                          if (rName) rName.innerHTML = activeRival.name;
                          if (rTitle) rTitle.innerHTML = activeRival.title;
                          if (rImg) rImg.src = activeRival.avatar;
                          
                          const fRivalHp = document.getElementById('fight-rival-hp-fill');
                          const fRivalHpTxt = document.getElementById('fight-rival-hp-txt');
                          if (fRivalHp) fRivalHp.style.width = '100%';
                          if (fRivalHpTxt) fRivalHpTxt.innerHTML = `${rivalCurrentHp}/${activeRival.hp} HP`;
                          
                          MumbaiMafia.logCombat(`Target locked: Confronted ${activeRival.name}! Prepare to fight.`, 'system');
                        }
                      }
                    },
                    // Center content: Fight Panel
                    {
                      xtype: 'panel',
                      region: 'center',
                      margin: '0 0 0 15',
                      id: 'fight-arena-panel',
                      layout: { type: 'vbox', align: 'stretch' },
                      items: [
                        // Fighter Box
                        {
                          xtype: 'component',
                          margin: '0 0 15 0',
                          html: `
                            <div class="fight-matchup-container" id="fight-matchup-stage">
                              <!-- Player -->
                              <div class="fighter-box">
                                <img class="fighter-img" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80" style="border-color:var(--green-success)">
                                <div style="font-weight:700; color:#fff; font-size:14px">YOU</div>
                                <div style="font-size:11px; color:var(--text-muted)">Armed with ${MumbaiMafia.state.equippedWeapon}</div>
                                <div class="progress-bar-outer" style="margin-top:8px; width:100%; height:8px">
                                  <div id="fight-player-hp-fill" class="progress-bar-inner progress-health" style="width:100%"></div>
                                </div>
                                <div id="fight-player-hp-txt" style="font-size:10px; color:#fff; font-weight:700; margin-top:2px">100/100 HP</div>
                              </div>
                              
                              <!-- VS -->
                              <div class="vs-badge">VS</div>
                              
                              <!-- Enemy -->
                              <div class="fighter-box">
                                <img id="fight-rival-avatar" class="fighter-img" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80">
                                <div id="fight-rival-name" style="font-weight:700; color:#fff; font-size:14px">Chhota Rajan (Level 1)</div>
                                <div id="fight-rival-title" style="font-size:11px; color:var(--gold); text-transform:uppercase">Slum Lord</div>
                                <div class="progress-bar-outer" style="margin-top:8px; width:100%; height:8px">
                                  <div id="fight-rival-hp-fill" class="progress-bar-inner progress-health" style="width:100%"></div>
                                </div>
                                <div id="fight-rival-hp-txt" style="font-size:10px; color:#fff; font-weight:700; margin-top:2px">80/80 HP</div>
                              </div>
                            </div>
                          `
                        },
                        // Action Buttons
                        {
                          xtype: 'container',
                          layout: 'hbox',
                          margin: '0 0 15 0',
                          defaults: { flex: 1, margin: '0 5 0 5', height: 40 },
                          items: [
                            {
                              xtype: 'button',
                              text: '<i class="fa-solid fa-skull"></i> ATTACK',
                              cls: 'mafia-btn-primary',
                              handler: function() {
                                executeCombatRound('attack');
                              }
                            },
                            {
                              xtype: 'button',
                              text: '<i class="fa-solid fa-shield-halved"></i> DODGE',
                              cls: 'mafia-btn-dark',
                              handler: function() {
                                executeCombatRound('dodge');
                              }
                            },
                            {
                              xtype: 'button',
                              text: '<i class="fa-solid fa-suitcase-medical"></i> HEAL',
                              cls: 'mafia-btn-gold',
                              handler: function() {
                                const s = MumbaiMafia.state.stats;
                                const inv = MumbaiMafia.state.inventory;
                                
                                if (inv.items.firstaid <= 0) {
                                  Ext.Msg.alert('No Kits', 'You have no First Aid Kits left! Buy them at the shop.');
                                  return;
                                }
                                
                                if (s.health >= s.maxHealth) {
                                  Ext.Msg.alert('Healthy', 'Your health is already full!');
                                  return;
                                }
                                
                                inv.items.firstaid--;
                                s.health = Math.min(s.maxHealth, s.health + 50);
                                MumbaiMafia.updateUI();
                                
                                MumbaiMafia.logCombat(`Used a First Aid Kit. Restored +50 Health!`, 'player');
                              }
                            }
                          ]
                        },
                        // Quick instructions
                        {
                          xtype: 'component',
                          html: `
                            <div style="font-size:11px; color:var(--text-muted); text-align:center; padding:10px; border:1px dashed rgba(255,255,255,0.05); border-radius:4px">
                              <b>Combat Instructions:</b> Attacks deal damage based on your equipped weapon. Dodging halves incoming damage and yields a counter-attack chance. Keep an eye on your Health and heal using First Aid Kits when low!
                            </div>
                          `
                        }
                      ]
                    }
                  ]
                },

                // TAB 3: AREA MAP / TERRITORY OPERATIONS
                {
                  title: '<i class="fa-solid fa-map" style="margin-right:8px;"></i> Territories',
                  layout: 'vbox',
                  bodyPadding: 20,
                  scrollable: true,
                  id: 'tab-map',
                  items: [
                    {
                      xtype: 'component',
                      width: '100%',
                      margin: '0 0 15 0',
                      html: `
                        <div style="border-bottom:1px solid rgba(255,59,48,0.2); padding-bottom:10px; margin-bottom:15px">
                          <h2 style="margin:0; font-size:1.5rem; color:#fff">Mumbai Territory Map</h2>
                          <p style="margin:4px 0 0 0; font-size:0.9rem; color:var(--text-muted)">Capture local areas in Mumbai to secure continuous cash flow and respect.</p>
                        </div>
                      `
                    },
                    // List of territories
                    {
                      xtype: 'container',
                      width: '100%',
                      layout: 'vbox',
                      id: 'territories-container-id',
                      items: [] // Will be populated dynamically in render/init
                    }
                  ],
                  listeners: {
                    activate: function() {
                      // Dynamically render territories list when tab opens
                      const cont = Ext.getCmp('territories-container-id');
                      cont.removeAll();
                      
                      territoryStore.each(function(rec) {
                        cont.add({
                          xtype: 'panel',
                          width: '100%',
                          margin: '0 0 15 0',
                          html: `
                            <div class="territory-card">
                              <div class="territory-header">
                                <span class="territory-name"><i class="fa-solid fa-map-pin" style="color:var(--primary-red); margin-right:8px;"></i>${rec.data.name}</span>
                                <span class="territory-status ${rec.data.claimed ? 'claimed' : 'unclaimed'}">${rec.data.claimed ? 'Captured' : 'Hostile Turf'}</span>
                              </div>
                              <div style="font-size:13px; color:var(--text-muted); margin-bottom:12px">${rec.data.desc}</div>
                              <div style="display:flex; justify-content:space-between; align-items:center;">
                                <div style="font-size:11px; color:var(--text-muted); display:flex; gap:15px">
                                  <span>Energy Cost: <b style="color:#fff">${rec.data.energyCost} EP</b></span>
                                  <span>Cash Reward: <b style="color:var(--gold)">₹${rec.data.cashReward.toLocaleString('en-IN')}</b></span>
                                  <span>Respect: <b style="color:var(--primary-red)">+${rec.data.respectReward}</b></span>
                                </div>
                                <div id="btn-container-${rec.data.id}"></div>
                              </div>
                            </div>
                          `,
                          listeners: {
                            afterrender: function() {
                              // Dynamically inject button
                              Ext.create('Ext.button.Button', {
                                renderTo: `btn-container-${rec.data.id}`,
                                text: rec.data.claimed ? '<i class="fa-solid fa-check"></i> Racket Claimed' : '<i class="fa-solid fa-skull"></i> Extort Turf',
                                cls: rec.data.claimed ? 'mafia-btn-dark' : 'mafia-btn-primary',
                                disabled: rec.data.claimed,
                                width: 140,
                                handler: function() {
                                  const s = MumbaiMafia.state.stats;
                                  if (s.energy < rec.data.energyCost) {
                                    Ext.Msg.alert('Exhausted', 'You do not have enough crime energy to extort this turf! Go sleep and rest.');
                                    return;
                                  }
                                  
                                  // Deduct stats
                                  s.energy -= rec.data.energyCost;
                                  s.cash += rec.data.cashReward;
                                  s.respect += rec.data.respectReward;
                                  rec.set('claimed', true);
                                  
                                  // Re-render tab
                                  Ext.getCmp('game-tabs').getActiveTab().fireEvent('activate');
                                  MumbaiMafia.updateUI();
                                  
                                  MumbaiMafia.logCombat(`Successfully captured and extorted protection money from ${rec.data.name}! Gained ₹${rec.data.cashReward.toLocaleString('en-IN')}`, 'player');
                                }
                              });
                            }
                          }
                        });
                      });
                    }
                  }
                },

                // TAB 4: BLACK MARKET (SHOP & INVENTORY)
                {
                  title: '<i class="fa-solid fa-bag-shopping" style="margin-right:8px;"></i> Black Market',
                  layout: 'border',
                  bodyPadding: 20,
                  id: 'tab-market',
                  items: [
                    // West content: Shop Grid
                    {
                      xtype: 'grid',
                      region: 'west',
                      width: 420,
                      title: '<i class="fa-solid fa-cart-shopping"></i> Underworld Store',
                      store: shopStore,
                      columns: [
                        { 
                          text: 'Black Market Items', 
                          dataIndex: 'name', 
                          flex: 1, 
                          renderer: (v, m, r) => `<div style="display:flex; align-items:center; gap:10px;">
                            <div style="background:rgba(255,255,255,0.03); width:32px; height:32px; border-radius:50%; display:flex; justify-content:center; align-items:center;">
                              <i class="fa-solid ${r.data.icon}" style="color:var(--gold)"></i>
                            </div>
                            <div>
                              <b>${r.data.name}</b><br><span style="font-size:10px; color:var(--text-muted)">${r.data.effect}</span>
                            </div>
                          </div>`
                        },
                        { 
                          text: 'Cost', 
                          dataIndex: 'cost', 
                          width: 100, 
                          renderer: v => `<span style="color:var(--gold); font-weight:700">₹${v.toLocaleString('en-IN')}</span>` 
                        },
                        {
                          xtype: 'actioncolumn',
                          width: 80,
                          align: 'center',
                          items: [{
                            iconCls: 'x-fa fa-shopping-cart',
                            tooltip: 'Buy Item',
                            handler: function(grid, rowIndex, colIndex) {
                              const rec = grid.getStore().getAt(rowIndex);
                              const s = MumbaiMafia.state.stats;
                              const inv = MumbaiMafia.state.inventory;

                              if (s.cash < rec.data.cost) {
                                Ext.Msg.alert('Broke', 'You do not have enough cash to buy this item! Execute quick crimes or capture territories first.');
                                return;
                              }

                              s.cash -= rec.data.cost;

                              if (rec.data.type === 'weapon') {
                                // Add to weapons array if not already present
                                const weaponCleanName = rec.data.name.split(' (')[0];
                                if (inv.weapons.includes(weaponCleanName)) {
                                  Ext.Msg.alert('Already Owned', `You already own the ${weaponCleanName}!`);
                                  s.cash += rec.data.cost; // refund cash
                                  return;
                                }
                                inv.weapons.push(weaponCleanName);
                                MumbaiMafia.logCombat(`Purchased ${weaponCleanName} from the Black Market!`, 'player');
                              } else {
                                // Add to consumables count
                                if (rec.data.id === 'item_chai') {
                                  inv.items.chai++;
                                } else if (rec.data.id === 'item_firstaid') {
                                  inv.items.firstaid++;
                                }
                                MumbaiMafia.logCombat(`Purchased ${rec.data.name} from the Black Market!`, 'player');
                              }

                              MumbaiMafia.updateUI();
                            }
                          }]
                        }
                      ]
                    },

                    // Center Content: Personal Inventory
                    {
                      xtype: 'panel',
                      region: 'center',
                      margin: '0 0 0 15',
                      title: '<i class="fa-solid fa-briefcase"></i> Player Arsenal & Gear',
                      layout: { type: 'vbox', align: 'stretch' },
                      bodyPadding: 15,
                      items: [
                        // Weapon grid
                        {
                          xtype: 'grid',
                          title: 'Weapons Arsenal',
                          id: 'inventory-grid-id',
                          height: 250,
                          margin: '0 0 20 0',
                          store: inventoryStore,
                          columns: [
                            { text: 'Weapon Name', dataIndex: 'name', flex: 1, renderer: v => `<b>${v}</b>` },
                            { text: 'Effect', dataIndex: 'effect', width: 120 },
                            { 
                              text: 'Equipped Status', 
                              dataIndex: 'equipped', 
                              width: 140,
                              renderer: v => v === 'EQUIPPED' ? `<span style="color:var(--green-success); font-weight:700"><i class="fa-solid fa-square-check"></i> ${v}</span>` : `<span style="color:var(--text-muted)">${v}</span>`
                            },
                            {
                              xtype: 'actioncolumn',
                              width: 80,
                              align: 'center',
                              items: [{
                                iconCls: 'x-fa fa-check',
                                tooltip: 'Equip Weapon',
                                handler: function(grid, rowIndex, colIndex) {
                                  const rec = grid.getStore().getAt(rowIndex);
                                  if (rec.data.equipped === 'EQUIPPED') {
                                    Ext.Msg.alert('Equipped', 'This weapon is already equipped!');
                                    return;
                                  }
                                  
                                  MumbaiMafia.state.equippedWeapon = rec.data.name;
                                  MumbaiMafia.updateUI();
                                  MumbaiMafia.logCombat(`Equipped weapon: ${rec.data.name}! Damage profile updated.`, 'system');
                                }
                              }]
                            }
                          ],
                          listeners: {
                            activate: function() {
                              this.getStore().reload();
                            }
                          }
                        },

                        // Consumables Quick Inventory Card
                        {
                          xtype: 'panel',
                          title: 'Consumable Supplies',
                          bodyPadding: 15,
                          style: 'background:rgba(20,24,33,0.7);',
                          layout: 'hbox',
                          defaults: { flex: 1, margin: '0 10 0 10' },
                          items: [
                            // Chai
                            {
                              xtype: 'component',
                              html: `
                                <div style="display:flex; justify-content:space-between; align-items:center; background:#12141a; padding:12px; border-radius:6px; border:1px solid var(--border-color)">
                                  <div>
                                    <div style="font-weight:700; color:#fff"><i class="fa-solid fa-mug-hot" style="color:var(--gold); margin-right:6px"></i>Cutting Chai</div>
                                    <div style="font-size:10px; color:var(--text-muted)">Restores +30 Energy (EP)</div>
                                  </div>
                                  <div style="display:flex; align-items:center; gap:10px;">
                                    <span style="font-size:16px; font-weight:800; color:var(--gold)" id="inv-chai-count">0</span>
                                    <div id="btn-chai-use-container"></div>
                                  </div>
                                </div>
                              `,
                              listeners: {
                                afterrender: function() {
                                  Ext.create('Ext.button.Button', {
                                    renderTo: 'btn-chai-use-container',
                                    text: 'Drink',
                                    cls: 'mafia-btn-gold',
                                    handler: function() {
                                      const s = MumbaiMafia.state.stats;
                                      const inv = MumbaiMafia.state.inventory;
                                      
                                      if (inv.items.chai <= 0) {
                                        Ext.Msg.alert('No Chai', 'You do not have any Cutting Chai left! Buy some at the shop.');
                                        return;
                                      }
                                      
                                      if (s.energy >= s.maxEnergy) {
                                        Ext.Msg.alert('Full Energy', 'Your energy is already full!');
                                        return;
                                      }
                                      
                                      inv.items.chai--;
                                      s.energy = Math.min(s.maxEnergy, s.energy + 30);
                                      MumbaiMafia.updateUI();
                                      
                                      MumbaiMafia.logCombat(`Drank a hot cup of Cutting Chai. Restored +30 Energy!`, 'player');
                                    }
                                  });
                                }
                              }
                            },
                            // First aid
                            {
                              xtype: 'component',
                              html: `
                                <div style="display:flex; justify-content:space-between; align-items:center; background:#12141a; padding:12px; border-radius:6px; border:1px solid var(--border-color)">
                                  <div>
                                    <div style="font-weight:700; color:#fff"><i class="fa-solid fa-suitcase-medical" style="color:var(--primary-red); margin-right:6px"></i>First Aid Kit</div>
                                    <div style="font-size:10px; color:var(--text-muted)">Restores +50 Health (HP)</div>
                                  </div>
                                  <div style="display:flex; align-items:center; gap:10px;">
                                    <span style="font-size:16px; font-weight:800; color:var(--primary-red)" id="inv-fa-count">0</span>
                                    <div id="btn-fa-use-container"></div>
                                  </div>
                                </div>
                              `,
                              listeners: {
                                afterrender: function() {
                                  Ext.create('Ext.button.Button', {
                                    renderTo: 'btn-fa-use-container',
                                    text: 'Use',
                                    cls: 'mafia-btn-primary',
                                    handler: function() {
                                      const s = MumbaiMafia.state.stats;
                                      const inv = MumbaiMafia.state.inventory;
                                      
                                      if (inv.items.firstaid <= 0) {
                                        Ext.Msg.alert('No Kits', 'You do not have any First Aid Kits left! Buy some at the shop.');
                                        return;
                                      }
                                      
                                      if (s.health >= s.maxHealth) {
                                        Ext.Msg.alert('Full Health', 'Your Health is already full!');
                                        return;
                                      }
                                      
                                      inv.items.firstaid--;
                                      s.health = Math.min(s.maxHealth, s.health + 50);
                                      MumbaiMafia.updateUI();
                                      
                                      MumbaiMafia.logCombat(`Used a First Aid Kit. Restored +50 Health!`, 'player');
                                    }
                                  });
                                }
                              }
                            }
                          ]
                        }
                      ]
                    }
                  ]
                }
              ],
              listeners: {
                tabchange: function(tabPanel, newTab) {
                  // Reload grid store or stats when tab activates
                  MumbaiMafia.updateUI();
                }
              }
            },

            // Immersive Underworld News Ticker at bottom
            {
              xtype: 'panel',
              region: 'south',
              height: 35,
              layout: 'fit',
              bodyPadding: 0,
              html: `
                <div class="news-ticker">
                  <div class="ticker-content">
                    🔥 UNDERWORLD NOTIFICATION BULLETIN: DHARAVI RACKET REVENUE INCREASED BY 15% ... POLICE INK ENCOUNTER WARNING IN ANDHERI SUBURBS ... GANGLAND WARS SPARKS ACROSS CENTRAL MUMBAI ... EQUIP AK-47 FOR HIGH DAMAGE MULTIPLIER ...
                  </div>
                </div>
              `
            }
          ]
        }
      ]
    });

    // Real-Time Combat Round Engine
    function executeCombatRound(action) {
      const stage = document.getElementById('fight-matchup-stage');
      const s = MumbaiMafia.state.stats;
      
      if (s.health <= 0) {
        Ext.Msg.alert('Dead', 'You are dead! Sleep or heal at the safehouse before fighting again.');
        return;
      }
      
      if (rivalCurrentHp <= 0) {
        Ext.Msg.alert('Rival Defeated', `You have already defeated ${activeRival.name}! Select a tougher rival.`);
        return;
      }

      // Add shaking combat anim
      if (stage) {
        stage.classList.remove('combat-shake');
        void stage.offsetWidth; // trigger reflow
        stage.classList.add('combat-shake');
      }

      let playerDamage = 0;
      let playerHitMsg = '';
      
      // Calculate Player Turn
      const baseDmg = MumbaiMafia.state.weaponsDamage[MumbaiMafia.state.equippedWeapon] || 5;
      
      if (action === 'attack') {
        playerDamage = baseDmg + Math.floor(Math.random() * 8);
        playerHitMsg = `You attacked <b>${activeRival.name}</b> with <b>${MumbaiMafia.state.equippedWeapon}</b> dealing <b style="color:var(--green-success)">${playerDamage} damage</b>!`;
      } else if (action === 'dodge') {
        const dodgeSuccess = Math.random() < 0.65;
        if (dodgeSuccess) {
          playerDamage = Math.floor(baseDmg * 1.5) + Math.floor(Math.random() * 5);
          playerHitMsg = `💨 Beautiful Dodge! You slipped past the blow and landed a heavy counter-attack for <b style="color:var(--green-success)">${playerDamage} damage</b>!`;
        } else {
          playerDamage = Math.floor(baseDmg * 0.4);
          playerHitMsg = `Dodged failed! You stumbled and hit for only <b style="color:var(--green-success)">${playerDamage} damage</b>.`;
        }
      }

      // Apply damage to rival
      rivalCurrentHp = Math.max(0, rivalCurrentHp - playerDamage);
      const fRivalHp = document.getElementById('fight-rival-hp-fill');
      const fRivalHpTxt = document.getElementById('fight-rival-hp-txt');
      if (fRivalHp) fRivalHp.style.width = `${(rivalCurrentHp / activeRival.hp) * 100}%`;
      if (fRivalHpTxt) fRivalHpTxt.innerHTML = `${rivalCurrentHp}/${activeRival.hp} HP`;

      MumbaiMafia.logCombat(playerHitMsg, 'player');

      // Check if Rival is dead
      if (rivalCurrentHp <= 0) {
        // Victory!
        s.cash += activeRival.cashReward;
        s.respect += activeRival.respectReward;
        
        // Level up mechanic
        const reqRespect = s.level * 40;
        let leveledUp = false;
        if (s.respect >= reqRespect) {
          s.level++;
          s.maxHealth += 20;
          s.maxEnergy += 20;
          s.health = s.maxHealth;
          s.energy = s.maxEnergy;
          leveledUp = true;
        }

        MumbaiMafia.updateUI();
        
        let victoryText = `🎉 VICTORY! You knocked out <b>${activeRival.name}</b>! Gained <b>₹${activeRival.cashReward.toLocaleString('en-IN')} cash</b> and <b>+${activeRival.respectReward} respect</b>.`;
        if (leveledUp) {
          victoryText += `<br><span style="color:var(--gold); font-weight:800; font-size:14px">🔥 LEVEL UP! You are now Level ${s.level}! Health and Energy increased.</span>`;
        }

        Ext.Msg.alert('Victory', victoryText);
        MumbaiMafia.logCombat(`Defeated rival ${activeRival.name}! Claimed underworld bounty!`, 'system');
        return;
      }

      // Enemy Counter-Turn
      let enemyDamage = Math.floor(activeRival.attack * 0.7) + Math.floor(Math.random() * activeRival.attack * 0.5);
      
      // If player dodged successfully, reduce enemy damage
      if (action === 'dodge' && playerHitMsg.startsWith('💨')) {
        enemyDamage = Math.floor(enemyDamage * 0.2); // 80% damage reduction
      }

      // Deduct player health
      s.health = Math.max(0, s.health - enemyDamage);
      MumbaiMafia.updateUI();

      let enemyHitMsg = `☠️ <b>${activeRival.name}</b> strikes back dealing <b style="color:var(--primary-red)">${enemyDamage} damage</b>!`;
      if (action === 'dodge' && playerHitMsg.startsWith('💨')) {
        enemyHitMsg = `🛡️ Dodged! Incoming damage from ${activeRival.name} mitigated down to <b style="color:var(--primary-red)">${enemyDamage} damage</b>!`;
      }

      MumbaiMafia.logCombat(enemyHitMsg, 'enemy');

      // Check if Player is dead
      if (s.health <= 0) {
        Ext.Msg.alert('Defeated', `☠️ You were brutally beaten down by <b>${activeRival.name}</b>! You woke up in a safehouse with 0 Health. Sleep or Rest to recover.`);
        MumbaiMafia.logCombat(`Wasted! You were knocked out by ${activeRival.name}. Safehouse treatment requested.`, 'system');
      }
    }

    // Bind update method to global object
    MumbaiMafia.updateUI();
  }
});

// Selection handler in character choice screen
window.selectGangster = function(role, avatarUrl) {
  // Remove selection from all cards
  const cards = ['card-bhai', 'card-shooter', 'card-queen'];
  cards.forEach(c => {
    const el = document.getElementById(c);
    if (el) el.classList.remove('selected');
  });

  // Add selection to active card
  let activeCardId = 'card-bhai';
  if (role === 'Shooter') activeCardId = 'card-shooter';
  else if (role === 'Madam') activeCardId = 'card-queen';

  const activeCard = document.getElementById(activeCardId);
  if (activeCard) activeCard.classList.add('selected');

  // Update State selection details
  MumbaiMafia.state.character.role = role;
  MumbaiMafia.state.character.avatar = avatarUrl;
};
