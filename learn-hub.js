/* DG317 CarStuff: History timeline, How It Works cards, Learn & Train (schools by state).
   Plain facts, kid-safe. School info checked Dec 20, 2026. */
(function(){
const css=`
#csTabs button[hidden]{display:none!important}
#csPane-links button:not(.learnCard),#csPane-guides button,#csPane-links .aff-grid button{background:rgba(0,0,0,.35)!important;border:1px solid rgba(255,106,0,.7)!important;color:#fff!important;box-shadow:none!important;text-shadow:none!important}
#csPane-links button:not(.learnCard):hover,#csPane-guides button:hover{background:rgba(255,106,0,.13)!important;border-color:#ff8a2a!important}
.lkGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:7px;margin:0 0 6px}
.lkGrid button{margin:0!important;text-align:left!important;padding:9px 11px!important;font-size:14px!important;line-height:1.25}
.lkGrid button small{display:block;color:#aaa;font-size:11.5px;font-weight:400;margin-top:2px}
.tnList{display:grid;gap:6px;margin:0 0 8px}
.tnRow{display:block;text-align:left!important;padding:8px 11px!important}
.tnRow small{color:#999;font-weight:400;margin-left:6px}
.lhNote{color:#bbb;font-size:13px;margin:0 0 10px;line-height:1.4}
.lhChips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.lhChips button{width:auto!important;display:inline-block!important;margin:0;padding:6px 11px;border-radius:999px;background:transparent!important;border:1px solid #ff6a00!important;color:#ffd2ad!important;font-size:13px;font-weight:600;transform:none;box-shadow:none}
.lhChips button.on{background:rgba(255,106,0,.18)!important;color:#fff!important}
.tl{position:relative;margin:0 0 18px;padding-left:4px}
.tlRow{display:grid;grid-template-columns:62px 1fr;gap:12px;padding:9px 0;border-bottom:1px solid #222}
.tlY{color:#ff8a2a;font-weight:800;font-size:17px;font-family:'Racing Sans One',Poppins,sans-serif}
.tlT b{color:#fff;display:block;font-size:15px;margin-bottom:2px}
.tlT span{color:#ccc;font-size:13.5px;line-height:1.4}
.tlT i{font-style:normal;font-size:11px;color:#999;margin-left:6px;white-space:nowrap}
.goneGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:14px}
.goneCard{border:1px solid #3a3a3a;border-radius:10px;padding:8px 10px;background:rgba(0,0,0,.3)}
.goneCard b{color:#ffcfa6;display:block}.goneCard span{color:#999;font-size:12px}.goneCard em{display:block;color:#ccc;font-size:12px;font-style:normal;margin-top:3px;line-height:1.35}
.howGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;margin-bottom:14px;align-items:start}
.howCard{border:1px solid #ff6a00;border-radius:12px;background:rgba(0,0,0,.35);overflow:hidden}
.howCard summary{list-style:none;cursor:pointer;padding:11px 13px;display:grid;grid-template-columns:34px 1fr 16px;gap:8px;align-items:center}
.howCard summary::-webkit-details-marker{display:none}
.howCard summary .e{font-size:24px}.howCard summary b{color:#ff8a2a;font-size:15px;display:block}.howCard summary small{color:#ccc;font-size:12.5px;line-height:1.35;display:block}
.howCard summary .ar{color:#ff8a2a;transition:transform .2s}.howCard[open] summary .ar{transform:rotate(90deg)}
.howBody{padding:0 14px 12px 14px;color:#ddd;font-size:13.5px;line-height:1.45}
.howBody ol{margin:4px 0 8px 18px;padding:0}.howBody li{margin:3px 0}
.howBody .dg{border-left:3px solid #ff6a00;padding:4px 8px;background:rgba(255,106,0,.08);border-radius:0 6px 6px 0;color:#ffe3cc}
.lhState{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px}
.lhState select{background:#111;color:#fff;border:1px solid #ff6a00;border-radius:8px;padding:7px 10px;font-size:14px;min-width:220px}
.lhStateOut{margin:0 0 16px}
.learnCard .lhTag,.lhTag{display:inline-block!important;width:auto!important;color:#111!important;font-weight:700!important;line-height:1.3!important;font-size:10.5px;font-weight:700;letter-spacing:.5px;color:#111;background:#ff8a2a;border-radius:4px;padding:1px 5px;margin-left:6px;vertical-align:middle}
`;
const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const go=u=>`openLink('${String(u).replace(/'/g,"%27")}')`;
const q=t=>'https://www.google.com/search?q='+encodeURIComponent(t);

/* ================= HISTORY ================= */
const CATS=[['all','⭐ All'],['tech','⚙️ Inventions & tech'],['co','🏭 Car companies'],['plant','🏗️ Plants & factories'],['road','🛣️ Roads & highways'],['work','👷 Workers & unions'],['safe','🛡️ Safety & clean air'],['fuel','⛽ Oil & fuel'],['ride','🚕 Taxis, rideshare & robotaxis']];
const TL=[
[1769,'tech','Steam on the street','Nicolas-Joseph Cugnot builds a steam-powered tractor in France. It is often called the first self-propelled road vehicle.'],
[1859,'fuel','First commercial oil well','Edwin Drake strikes oil in Titusville, Pennsylvania. Oil soon becomes the fuel of the car age.'],
[1876,'tech','The four-stroke engine','Nikolaus Otto builds the four-stroke gas engine. Most car engines still use his "Otto cycle" today.'],
[1886,'tech','The first true car','Karl Benz patents the Benz Patent-Motorwagen, a three-wheeler with a gas engine.'],
[1888,'tech','The first road trip','Bertha Benz drives the Motorwagen about 65 miles to her mother\u2019s house, buying fuel at a pharmacy along the way.'],
[1893,'co','America\u2019s first gas cars','The Duryea brothers road-test one of the first American gasoline cars in Springfield, Massachusetts.'],
[1896,'co','Ford\u2019s Quadricycle','Henry Ford test-drives his first car, the Quadricycle, in Detroit.'],
[1897,'tech','The diesel engine runs','Rudolf Diesel\u2019s engine works: no spark plugs, it lights the fuel with squeezed, hot air.'],
[1901,'co','First mass-produced American car','The Curved Dash Oldsmobile is built in big numbers. The same year the Spindletop gusher in Texas makes oil cheap and plentiful.'],
[1903,'co','Ford Motor Company is born','Henry Ford and investors start Ford Motor Company in Michigan.'],
[1904,'plant','Ford\u2019s Piquette Avenue Plant','Ford moves into a bigger Detroit factory on Piquette Avenue. The first Model Ts are built here in 1908. Studebaker buys it in 1911, and today it\u2019s a museum.'],
[1904,'co','REO is founded','Ransom E. Olds leaves Oldsmobile and starts REO in Lansing, Michigan. REO is his initials.'],
[1907,'ride','The first taxis','Gas-powered cabs with fare meters (taximeters) hit New York City. That\u2019s where the word "taxi" comes from.'],
[1908,'co','Model T + General Motors','Ford launches the Model T, the car that put America on wheels. William Durant founds General Motors.'],
[1909,'road','First mile of concrete road','A mile of Woodward Avenue in Detroit is paved with concrete, the first in the U.S.'],
[1910,'plant','Highland Park opens','Ford moves Model T production to its huge new Highland Park plant, nicknamed the "Crystal Palace" for all its windows.'],
[1911,'co','Chevrolet starts','Racer Louis Chevrolet and William Durant start Chevrolet.'],
[1912,'tech','No more hand cranks','Cadillac offers the electric self-starter, invented by Charles Kettering.'],
[1913,'tech','The moving assembly line','Ford\u2019s Highland Park plant cuts Model T build time from over 12 hours to about 1.5 hours.'],
[1914,'work','The $5 workday','Ford roughly doubles factory pay to $5 a day. The same year Cleveland gets the first electric traffic light.'],
[1915,'co','The REO Speed Wagon','REO\u2019s light truck goes on sale. Decades later it gives a famous rock band its name: Mom\u2019s favorite band \u2764\ufe0f Love you Mom!'],
[1916,'road','Washington pays for roads','The Federal Aid Road Act sends federal money to build roads for the first time.'],
[1917,'plant','The Rouge begins','Ford starts building the River Rouge complex in Dearborn. Iron ore and coal go in one end and finished cars come out the other. F-150s are still built there today.'],
[1925,'co','Chrysler is founded','Walter P. Chrysler starts Chrysler Corporation, the third of Detroit\u2019s "Big Three".'],
[1926,'road','Route 66 and the U.S. highway numbers','The U.S. Numbered Highway System starts, including Route 66 from Chicago to Los Angeles.'],
[1927,'co','Last Model T','Production ends after more than 15 million Model Ts.'],
[1932,'road','The first Autobahn stretch','Germany opens a highway between Cologne and Bonn with no crossroads, an early limited-access road.'],
[1935,'work','The UAW forms','Autoworkers form the United Auto Workers union.'],
[1937,'work','Flint sit-down strike ends','After a six-week sit-down strike in Flint, GM agrees to bargain with the UAW.'],
[1940,'road','America\u2019s first superhighway','The Pennsylvania Turnpike opens: long-distance, four lanes, no stoplights.'],
[1941,'work','Ford signs with the UAW','Ford becomes the last of the Big Three to sign a union contract. Willys starts building the WWII Jeep.'],
[1942,'co','Car plants go to war','U.S. civilian car building stops; factories build tanks, planes, Jeeps and engines until 1945.'],
[1942,'plant','Willow Run builds bombers','Ford\u2019s Willow Run plant in Michigan builds B-24 bombers for World War II, about one an hour at its peak.'],
[1948,'co','The Tucker 48','Preston Tucker\u2019s car has a center headlight that turns with the wheels and a padded dash. Only 51 are built; the company closes in 1949 after a government investigation, and Tucker is found not guilty in 1950.'],
[1950,'work','The "Treaty of Detroit"','GM and the UAW sign a five-year deal with pensions and cost-of-living raises, a model for factory jobs.'],
[1954,'co','Merger year','Nash and Hudson form American Motors (AMC); Studebaker and Packard join up.'],
[1956,'road','The Interstate Highway System','The Federal-Aid Highway Act plans about 41,000 miles of interstates.'],
[1959,'safe','The three-point seat belt','Volvo engineer Nils Bohlin\u2019s lap-and-shoulder belt arrives. Volvo lets every carmaker use the design free.'],
[1964,'co','Pony cars and muscle cars','The Ford Mustang debuts at the New York World\u2019s Fair. Pontiac\u2019s GTO kicks off the muscle-car era.'],
[1966,'co','Ford wins Le Mans','Ford\u2019s GT40s finish 1-2-3 at the 24 Hours of Le Mans, then win again in 1967, 1968 and 1969.'],
[1966,'safe','Federal safety standards','Congress passes the National Traffic and Motor Vehicle Safety Act. Studebaker builds its last car.'],
[1970,'safe','Clean Air Act and the EPA','A big clean-air law passes and the EPA is created. NHTSA, the recall agency, starts the same year.'],
[1973,'fuel','The oil crisis','An oil embargo causes gas shortages and long lines, and pushes carmakers toward smaller, thriftier cars.'],
[1975,'safe','Catalytic converters arrive','Most new U.S. cars get catalytic converters, and unleaded gas spreads. Congress also passes the first fuel-economy (CAFE) law.'],
[1984,'co','The minivan','Chrysler\u2019s Dodge Caravan and Plymouth Voyager create a whole new kind of family vehicle.'],
[1987,'co','Chrysler buys AMC','AMC is sold to Chrysler, mostly for Jeep, which lives on today.'],
[1996,'tech','OBD-II for every car','All new U.S. cars and light trucks get the same diagnostic port and code system that scan tools still use.'],
[1997,'tech','The first mass-made hybrid','The Toyota Prius goes on sale in Japan; hybrids reach the U.S. by 2000.'],
[2001,'co','Plymouth ends','Chrysler retires the Plymouth brand after 73 years.'],
[2004,'co','Oldsmobile ends','America\u2019s oldest car brand, started in 1897, builds its last car.'],
[2005,'ride','Robots finish the desert race','In the DARPA Grand Challenge, Stanford\u2019s self-driving "Stanley" wins a 132-mile desert course. No one finished the year before.'],
[2008,'tech','The Tesla Roadster','A small startup proves an electric car can be quick and go 200+ miles.'],
[2009,'co','Detroit restarts','GM and Chrysler go through bankruptcy and come out smaller. Google starts its self-driving car project.'],
[2010,'ride','Rideshare is born','Uber launches in San Francisco; Lyft follows in 2012. Pontiac, Saturn and Hummer end this year; Mercury follows in 2011.'],
[2014,'road','Solar roads get a test','The Netherlands opens SolaRoad, a short solar-panel bike path. France tries a 1 km solar road in 2016, but it makes far less power than hoped.'],
[2018,'ride','Robotaxis for the public','Waymo, Google\u2019s spin-off, opens a paid driverless ride service in the Phoenix area.'],
[2019,'plant','Lordstown closes','GM ends production at its Lordstown, Ohio plant, home of the Chevy Cruze, after more than 50 years.'],
[2021,'co','Stellantis forms','Fiat Chrysler and France\u2019s PSA combine. Jeep, Ram, Dodge and Chrysler are now Stellantis brands.'],
[2022,'tech','The electric F-150','Ford starts delivering the F-150 Lightning, an all-electric version of America\u2019s best-selling truck.'],
[2023,'work','The Stand Up Strike','For the first time, the UAW strikes Ford, GM and Stellantis all at once. New contracts bring big raises.'],
[2023,'plant','Last Camaro, Belvidere idled','The last sixth-gen Camaro, a manual ZL1 1LE, rolls out of Lansing Grand River Assembly on Dec 14. Stellantis idles its Belvidere, Illinois plant and later promises to reopen it to build a new Jeep.'],
[2023,'tech','One plug for everyone','Ford, then most other automakers, switch to Tesla\u2019s charging plug (NACS) for North American EVs.'],
[2025,'co','Ford heads back to Le Mans','Ford announces a hypercar to chase an overall Le Mans win, its first try in decades.'],
[2026,'co','The Ford GT41 hypercar','Ford reveals the GT41 at Ford Field on Thanksgiving, 60 years after the GT40\u2019s 1966 Le Mans sweep. It races in the World Endurance Championship in 2027 with a Mustang-based V8.']
];
const GONE=[['Tucker','1947–1949','51 cars, big ideas'],['Duesenberg','1913–1937','Luxury and racing legend'],['Cord','1929–1937','Front-wheel drive, hidden headlights'],['REO','1905–1936 (cars)','Trucks kept going for decades'],['Hudson','1909–1957','Hornet won NASCAR races'],['Nash','1916–1957','Early heater + seatbelts'],['Packard','1899–1958','"Ask the man who owns one"'],['DeSoto','1928–1961','Chrysler\u2019s mid-price brand'],['Edsel','1958–1960','Ford\u2019s famous flop'],['Studebaker','1902–1966','Started building wagons'],['AMC','1954–1988','Gremlin, Javelin, Eagle'],['Eagle','1988–1998','Talon and Vision'],['Plymouth','1928–2001','Road Runner, Barracuda'],['Oldsmobile','1897–2004','America\u2019s oldest brand'],['Pontiac','1926–2010','GTO, Firebird, Trans Am'],['Saturn','1990–2010','"A different kind of car company"'],['Hummer','1992–2010','Name returned as a GMC EV'],['Mercury','1939–2011','Cougar, Grand Marquis'],['Scion','2003–2016','Toyota\u2019s youth brand']];
let tlCat='all';
window.lhHistPick=c=>{tlCat=c;window.csRender_history();};
window.csRender_history=function(){
  const el=document.getElementById('csHistory'); if(!el) return;
  const rows=TL.filter(r=>tlCat==='all'||r[1]===tlCat);
  const lab=Object.fromEntries(CATS);
  el.innerHTML=`<div class="lhNote">From steam tractors to robotaxis. Tap a topic to filter.</div>
  <div class="lhChips">${CATS.map(([k,l])=>`<button class="${k===tlCat?'on':''}" onclick="lhHistPick('${k}')">${l}</button>`).join('')}</div>
  <div class="tl">${rows.map(r=>`<div class="tlRow"><div class="tlY">${r[0]}</div><div class="tlT"><b>${E(r[2])}${tlCat==='all'?`<i>${lab[r[1]]}</i>`:''}</b><span>${E(r[3])}</span></div></div>`).join('')}</div>
  <h3>🪦 Gone but not forgotten: U.S. car brands</h3>
  <div class="goneGrid">${GONE.map(g=>`<div class="goneCard"><b>${E(g[0])}</b><span>${E(g[1])}</span><em>${E(g[2])}</em></div>`).join('')}</div>
  <div class="disclaimer">Years are the commonly cited dates; some brands kept selling leftover cars or trucks after the last year shown.</div>`;
};

/* ================= HOW IT WORKS ================= */
const HOW=[
['🔥','The 4-stroke engine','Suck, squeeze, bang, blow.',['Intake: the piston moves down and pulls in air and fuel.','Compression: the piston moves up and squeezes the mix.','Power: the spark plug fires and the burning mix pushes the piston down.','Exhaust: the piston moves up and pushes the burned gas out.'],'At 2,000 RPM, each cylinder fires about 1,000 times a minute.'],
['⛽','The fuel system','How gas gets from the tank to the engine.',['An electric pump inside the tank pushes fuel forward.','A filter catches dirt and rust.','The fuel rail holds fuel under pressure next to the engine.','The computer opens each injector for a few thousandths of a second.','The EVAP system catches gas fumes so they don\u2019t escape into the air. A loose gas cap can set a check-engine light.'],'Running on a near-empty tank makes the pump work hotter, because the fuel keeps it cool.'],
['💉','Fuel injection','Why carburetors went away.',['Injectors spray a fine mist of fuel, like a spray bottle.','Port injection sprays into the intake; direct injection sprays right into the cylinder.','Oxygen sensors in the exhaust tell the computer if the mix is too rich or too lean.','The computer aims for about 14.7 parts air to 1 part fuel for gasoline.'],'Carburetors used air flow to suck fuel in. Injection is cleaner, starts easier and gets better mileage.'],
['🧪','The catalytic converter','Turns the worst exhaust gases into less harmful ones.',['Inside is a ceramic honeycomb coated with platinum, palladium and rhodium.','Carbon monoxide becomes carbon dioxide.','Unburned fuel becomes carbon dioxide and water.','Nitrogen oxides are split back into nitrogen and oxygen.','An oxygen sensor after the converter checks it\u2019s working (code P0420 = it isn\u2019t).'],'It only works once it’s several hundred degrees hot, so most pollution comes from the first minute after a cold start.'],
['🛢️','Oil to gas, diesel and plastic','What happens at a refinery.',['Crude oil is heated until most of it turns to vapor.','In a tall distillation tower, vapors cool and turn back to liquid at different heights.','Light gases (propane, butane) come off the top; then gasoline parts, jet fuel and kerosene, then diesel.','Heavy leftovers are "cracked" into more gasoline or used for asphalt.','Plastics start mostly from naphtha and natural gas liquids, broken into building blocks like ethylene.'],'Refining and burning fuel both cause pollution. Cleaner fuels (like ultra-low-sulfur diesel) and better exhaust parts cut a lot of it.'],
['🚛','Diesel engines','No spark plugs needed.',['Diesels squeeze air much harder than gas engines, so the air gets very hot.','Fuel sprayed into that hot air lights by itself.','Diesel fuel holds more energy per gallon, so diesels are great for towing and mileage.','Modern diesels use a particulate filter (DPF) to trap soot.','They also use DEF fluid (made with urea) in an SCR system to cut nitrogen oxides.'],'Never put DEF in the fuel tank. It\u2019s a very expensive mistake!'],
['🌀','Turbochargers','Free power from exhaust.',['Exhaust gas spins a turbine wheel.','A shaft connects it to a compressor wheel that pushes extra air into the engine.','More air lets the engine burn more fuel, which makes more power.','An intercooler cools the air so it\u2019s denser.','A wastegate keeps boost from going too high.'],'Turbos can spin over 100,000 RPM. That\u2019s why letting the engine idle a bit after hard driving helps them last.'],
['⚙️','Transmissions','Gears let a small engine move a heavy car.',['Manual: you press a clutch and pick the gear yourself.','Automatic: a torque converter and planetary gear sets shift for you.','CVT: a belt or chain rides on pulleys that change size, so there are no set gears.','Dual-clutch: two clutches, one for odd gears and one for even, for very fast shifts.'],'Low gears give pulling power to get moving; high gears let the engine relax at highway speed.'],
['🛞','Drivetrains: FWD, RWD, AWD, 4WD','Which wheels get the power.',['FWD: front wheels pull. Common, light and good on gas.','RWD: rear wheels push. Classic for trucks, muscle cars and race cars.','AWD: all four wheels, run automatically. Great on wet or snowy roads.','4WD: a transfer case with a low range for mud, rocks and deep snow.','Differentials let the left and right wheels spin at different speeds in turns.'],'AWD helps you go in snow, but it doesn\u2019t help you stop. Good tires matter most.'],
['🔋','Hybrids','Gas engine + electric motor teamwork.',['A battery and electric motor help the gas engine, especially at low speed.','Regenerative braking turns slowing down into electricity.','Mild hybrids just help a little; full hybrids can drive short distances on electric only.','Plug-in hybrids have bigger batteries you charge at home.'],'Hybrid brake pads often last much longer because the motor does a lot of the slowing.'],
['⚡','Electric cars (EVs)','Batteries and motors instead of fuel and pistons.',['A big lithium-ion battery stores energy as direct current (DC).','An inverter changes it to AC for the motor.','The motor spins the wheels through a single gear.','Level 1 charging uses a normal outlet, Level 2 a 240-volt plug, DC fast charging a station.'],'Electric motors give full pulling power from 0 RPM, which is why EVs feel so quick off the line.'],
['💧','Hydrogen fuel cells','Electricity from hydrogen, with water out the tailpipe.',['Hydrogen gas is stored in strong tanks.','In the fuel cell it combines with oxygen from the air.','That makes electricity to run an electric motor.','The only exhaust is water vapor.'],'The hard part is making and delivering hydrogen cleanly. There are only a few fill-up stations in the U.S.'],
['🛑','Brakes and ABS','How a 4,000-pound car stops.',['Pressing the pedal pushes brake fluid through lines.','Fluid pressure squeezes pads against spinning rotors (or shoes against drums).','Friction turns motion into heat.','ABS pulses the brakes very fast if a wheel starts to lock, so you can still steer.'],'Brake fluid soaks up water over time, so it needs changing every few years.'],
['🔌','OBD-II and trouble codes','The car\u2019s built-in self-check.',['Every 1996-and-newer U.S. car has the same port under the dash.','The computer watches sensors and runs self-tests while you drive.','If something fails, it saves a code and may turn on the check-engine light.','Codes like P0420 have a letter (P = powertrain) plus four numbers.'],'A code tells you which test failed, not which part to buy. Testing comes before replacing.'],
['🛣️','How roads are built','More layers than you think.',['Dirt is graded and packed hard (the subgrade).','A thick layer of crushed rock goes on top (the base).','Then asphalt or concrete goes on, often in more than one layer.','Roads are shaped higher in the middle so rain runs off.','Water and freeze-thaw cycles are what make potholes.'],'Asphalt is held together by bitumen, a heavy leftover from oil refining.']
];
window.csRender_how=function(){
  const el=document.getElementById('csHow'); if(!el||el.dataset.done) return; el.dataset.done=1;
  el.innerHTML=`<div class="lhNote">Tap a card to open it. Simple enough for junior mechanics, true enough for the pros.</div>
  <div class="howGrid">${HOW.map(h=>`<details class="howCard"><summary><span class="e">${h[0]}</span><span><b>${E(h[1])}</b><small>${E(h[2])}</small></span><span class="ar">▶</span></summary>
   <div class="howBody"><ol>${h[3].map(s=>`<li>${E(s)}</li>`).join('')}</ol><div class="dg">🔧 DG says: ${E(h[4])}</div></div></details>`).join('')}</div>
  <div class="disclaimer">For learning only. Fuel, high-voltage hybrid/EV parts and hot exhaust can hurt you. Leave those repairs to a trained tech.</div>`;
};

/* ================= LEARN & TRAIN ================= */
const STATES='AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC District of Columbia|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'.split('|').map(s=>[s.slice(0,2),s.slice(3)]);
/* [name, town, what, link, tag] */
const SCHOOLS={
 MT:[
  ['MSU-Northern','Havre','Bachelor\u2019s (BS) in Automotive Technology, 2-year AAS and a 15-month Fast Track. Ford MLR, Toyota and Subaru training. ASE Education Foundation accredited.','https://www.msun.edu/academics/cots/program-AutoTech.aspx','4-YEAR'],
  ['Helena College','Helena','Automotive Technology AAS and certificate, plus a hybrid-vehicle certificate. Grads can finish a bachelor\u2019s at MSU-Northern through a partnership.','https://helenacollege.edu/academics/programs/auto/default.aspx',''],
  ['City College at MSU Billings','Billings','Automotive Technology AAS, plus Montana\u2019s only auto collision repair & refinishing program, and diesel.','https://msubillings.edu/citycollege/programs/ProgAutoTech.htm',''],
  ['Highlands College of Montana Tech','Butte','Automotive Technology AAS with industry certifications and paid work experience.','https://mtech.edu/automotive/',''],
  ['Missoula College (University of Montana)','Missoula','Diesel Equipment Technology AAS (heavy truck and construction equipment).','https://www.umt.edu/academics/programs/diesel-technology','DIESEL']
 ],
 MI:[
  ['Ferris State University','Big Rapids','BS in Automotive Engineering Technology (the nation\u2019s largest), BS in Automotive Management (also at Macomb CC), and AAS in Automotive Service Technology.','https://www.ferris.edu/CET/auto-heet/homepage.htm','4-YEAR'],
  ['Kettering University','Flint','Engineering university that used to be General Motors Institute; known for co-op jobs with automakers.',q('Kettering University automotive engineering'),'ENGINEERING'],
  ['Washtenaw Community College','Ann Arbor','One of Michigan\u2019s busiest auto programs: certificates and associate degrees.',q('Washtenaw Community College automotive program'),''],
  ['Macomb Community College','Warren','Automotive Technology with certificate options; Ferris\u2019 bachelor\u2019s is offered on campus.','https://www.macomb.edu/future-students/programs/automotive-technology.html',''],
  ['Henry Ford College','Dearborn','Several automotive degrees and certificates, right in Ford\u2019s hometown.',q('Henry Ford College automotive program'),''],
  ['Grand Rapids Community College','Grand Rapids','Automotive technology certificates and degrees.',q('Grand Rapids Community College automotive program'),''],
  ['Mott Community College','Flint','Automotive technology programs in the birthplace of GM.',q('Mott Community College automotive program'),'']
 ]
};
/* 4-year automotive degrees (state, name, link) */
const FOUR=[
 ['MI','Ferris State University','Big Rapids, MI','https://www.ferris.edu/CET/auto-heet/homepage.htm'],
 ['MT','MSU-Northern','Havre, MT','https://www.msun.edu/academics/cots/program-AutoTech.aspx'],
 ['KS','Pittsburg State University','Pittsburg, KS','https://pittstate.edu/automotive-and-engineering/programs/automotive-technology/index.html'],
 ['UT','Weber State University','Ogden, UT','https://www.weber.edu/automotive/automotive-vehicle-engineering-technology.html'],
 ['IL','Southern Illinois University','Carbondale, IL',q('Southern Illinois University Carbondale automotive technology')],
 ['ID','BYU-Idaho','Rexburg, ID',q('BYU-Idaho automotive engineering technology')],
 ['PA','Pennsylvania College of Technology','Williamsport, PA',q('Pennsylvania College of Technology automotive')],
 ['CO','Colorado State University Pueblo','Pueblo, CO',q('CSU Pueblo automotive industry management')],
 ['IN','Indiana State University','Terre Haute, IN',q('Indiana State University automotive engineering technology')],
 ['MN','Minnesota State University, Mankato','Mankato, MN',q('Minnesota State Mankato automotive engineering technology')]
];
const TRAIN=[
 ['ASE certification','ase.com','Pass the test for each area, plus about 2 years of hands-on work (school can count for some of it). Recertify every 5 years.','https://www.ase.com/'],
 ['ASE Entry-Level (students)','ase.com','For students in a school program. No work experience needed, good for 2 years.',q('ASE entry-level certification')],
 ['Ford ASSET','Ford & Lincoln dealers','2-year college degree with paid work at a Ford dealer.',q('Ford ASSET program schools')],
 ['GM ASEP','Chevy, GMC, Buick, Cadillac','College classes plus paid GM dealership work. Find a school near you.','https://gmasep.org/find-a-school'],
 ['Toyota T-TEN','Toyota & Lexus','Toyota\u2019s school partnership for future Toyota and Lexus techs.',q('Toyota T-TEN program schools')],
 ['Honda PACT','Honda & Acura','College program with a paid internship at a Honda or Acura dealer.','https://hondapact.com/'],
 ['Mopar CAP','Jeep, Ram, Dodge, Chrysler','2-year co-op degree; you work at a Stellantis dealer while in school.','https://www.mopar.com/en-us/mopar-cap.html'],
 ['Universal Technical Institute','uti.edu','Private trade school with campuses nationwide; brand training after the core course.','https://www.uti.edu/'],
 ['8D problem solving','Ford\u2019s Global 8D','The 8-step find-and-fix method the car industry uses for quality problems. Short online courses.','https://saemobilus.sae.org/courses/global-8d-pd111860'],
 ['Simplilearn','simplilearn.com','Online classes in project management, data and AI, handy for moving from the bay to a desk or engineering role.','https://www.simplilearn.com/'],
 ['Free library repair manuals','your library card','Many public libraries give free online access to repair databases. Ask what yours carries.',q('library online auto repair database')]
];
const card=(t,w,d,u,tag)=>`<button class="learnCard" onclick="${go(u)}"><b>${E(t)}${tag?`<span class="lhTag">${E(tag)}</span>`:''}</b><i>${E(w)}</i><span>${E(d)}</span></button>`;
window.lhState=function(code){
  const out=document.getElementById('lhStateOut'); if(!out) return;
  if(!code){ out.innerHTML=''; return; }
  const name=(STATES.find(s=>s[0]===code)||[])[1]||code, L=SCHOOLS[code]||[], F=FOUR.filter(f=>f[0]===code&&!L.some(s=>s[0]===f[1]));
  out.innerHTML=`<div class="learnGrid">${L.map(s=>card(s[0],s[1]+', '+code,s[2],s[3],s[4])).join('')}
    ${F.map(f=>card(f[1],f[2],'One of the few schools with a 4-year automotive degree.',f[3],'4-YEAR')).join('')}
    ${card('ASE-accredited schools in '+name,'ASE Education Foundation','The official finder for accredited auto, collision and truck programs. Pick '+name+' in the search.','https://aseeducationfoundation.org/find-a-program','')}
    ${card('More '+name+' auto programs','web search','Community colleges and high-school career centers near you.',q(name+' automotive technology college program'),'')}</div>
    ${L.length?'':'<div class="small-note" style="margin-top:6px">We\u2019ve hand-checked Montana and Michigan so far. More states are coming.</div>'}`;
};
window.csRender_learn=function(){
  const el=document.getElementById('csLearn'); if(!el||el.dataset.done) return; el.dataset.done=1;
  el.innerHTML=`<div class="lhNote">Want to turn wrenches for a living, or move up to engineering or management? Here\u2019s how techs get trained and certified. Info checked Dec 2026. Always confirm costs and dates with the school.</div>
  <h3>🗺️ Auto schools by state</h3>
  <div class="lhState"><select id="lhStateSel" onchange="lhState(this.value)" aria-label="Choose your state"><option value="">Choose your state…</option>${STATES.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('')}</select></div>
  <div class="lhStateOut" id="lhStateOut"></div>
  <h3>🎓 4-year automotive degrees</h3>
  <div class="lhNote">Only a handful of U.S. schools offer a bachelor\u2019s in automotive. Good for service management, field engineering and OEM jobs.</div>
  <div class="learnGrid">${FOUR.map(f=>card(f[1],f[2],'Bachelor\u2019s-level automotive program.',f[3],'4-YEAR')).join('')}</div>
  <h3>🏅 Certifications & factory programs</h3>
  <div class="learnGrid">${TRAIN.map(t=>card(t[0],t[1],t[2],t[3],'')).join('')}</div>`;
};
})();

/* ================= HOLIDAY LIGHTS (seasonal: tab shows Nov 15 - Jan 10) ================= */
(function(){
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const q=t=>'https://www.google.com/search?q='+encodeURIComponent(t);
/* [state, name, place, what, dates text, last night (YYYY-MM-DD or ''), link, kind] kind: drive | walk | race */
const LIGHTS=[
 ['NC','Speedway Christmas','Charlotte Motor Speedway, Concord','5 million+ lights on a 4-mile drive around the oval, pit road and infield road course, plus a Christmas Village.','Nov 20 – Jan 3 · 6–10 pm · closed Dec 24','2027-01-03','https://www.charlottemotorspeedway.com/events/speedway-christmas/','drive'],
 ['TN','Speedway in Lights','Bristol Motor Speedway','About 4 miles of displays including a lap of the famous half-mile oval, plus a Christmas Village in the infield.','Nov 20 – Jan 2 · 6–10 pm','2027-01-02','https://www.bristolmotorspeedway.com/events/speedway-in-lights/','drive'],
 ['NV','Glittering Lights','Las Vegas Motor Speedway','6 million+ LED lights on a 3-mile drive. Part of every ticket helps Speedway Children\u2019s Charities.','Nov 6 – Jan 3 · nightly','2027-01-03','https://www.lvms.com/','drive'],
 ['TX','Gift of Lights','Texas Motor Speedway, Fort Worth','3 million lights and glowing tunnels on a 2-mile drive.','through Jan 3','2027-01-03','https://www.texasmotorspeedway.com/','drive'],
 ['DE','Gift of Lights','Dover Motor Speedway (the Monster Mile)','About 2.5 million lights and 100+ scenes on a nearly 2-mile route.','through Jan 3','2027-01-03',q('Dover Motor Speedway Gift of Lights'),'drive'],
 ['IL','WonderLight\u2019s Christmas','World Wide Technology Raceway, Madison','1 million+ LED lights synced to music on your car radio.','through Jan 3','2027-01-03',q('WonderLights Christmas World Wide Technology Raceway'),'drive'],
 ['NH','Gift of Lights','New Hampshire Motor Speedway, Loudon','A 2.5-mile drive-through light show at "the Magic Mile."','check dates','',q('New Hampshire Motor Speedway Gift of Lights'),'drive'],
 ['MI','Nite Lites','Michigan International Speedway, Brooklyn','A 6.5-mile drive-through plus Christmas train rides. Enter at Gate 8.','Nov 26 – Jan 3 · train Thu–Sun','2027-01-03',q('Nite Lites Michigan International Speedway'),'drive'],
 ['MI','Holiday Nights in Greenfield Village','The Henry Ford, Dearborn','Walk lantern-lit streets, ride in a real Model T, skate, and end with fireworks. Tickets sell out.','Dec 3–6, 10–13, 17–23, 26–28 · 6:30–10 pm','2026-12-28','https://www.thehenryford.org/events/holiday-nights-in-greenfield-village/','walk'],
 ['GA','Holiday Lights of Woodstock','Dixie Speedway, Woodstock','Drive-through displays, then Santa\u2019s Village and a light maze.','from Nov 26 · closed Dec 24–25','',q('Holiday Lights of Woodstock Dixie Speedway'),'drive'],
 ['FL','Bradenton Holiday Lights Festival','Freedom Factory, Bradenton','Drive-through lights at the short track, then a Christmas village with a 50-foot tree.','check dates','',q('Bradenton Holiday Lights Festival Freedom Factory'),'drive'],
 ['FL','XMAS Tree Drags','Bradenton Motorsports Park','A yearly December drag race where racers strap Christmas trees, lights and wreaths to their cars. Watch it on YouTube.','mid-December','','https://www.youtube.com/@cleetusm','race'],
 ['MT','ZooLights','ZooMontana, Billings','Drive through the zoo\u2019s light displays, with sleigh rides and Santa on some nights.','December weekends · check dates','',q('ZooMontana ZooLights'),'drive'],
 ['MT','Bright Country Nights','Central Montana Fairgrounds, Lewistown','Drive-through light show every Thanksgiving weekend.','Thanksgiving weekend','',q('Bright Country Nights Lewistown'),'drive'],
 ['MT','Christmas Convoy & Truck Village','Gallatin Speedway, Belgrade','Light-covered big rigs gather at the speedway, then roll through town on a 7-mile route.','early December','',q('Belgrade Christmas Convoy Truck Village'),'drive']
];
const KIND={drive:'🚗 DRIVE-THRU',walk:'🚶 WALK-THRU',race:'🏁 RACE'};
const STN={};'AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'.split('|').forEach(s=>STN[s.slice(0,2)]=s.slice(3));
const today=()=>new Date().toISOString().slice(0,10);
const card=l=>{const over=l[5]&&l[5]<today();
  return `<button class="learnCard" onclick="openLink('${l[6].replace(/'/g,'%27')}')"${over?' style="opacity:.55"':''}><b>${E(l[1])}<span class="lhTag">${KIND[l[7]]}</span>${over?'<span class="lhTag" style="background:#777!important">ENDED</span>':''}</b><i>${E(l[2])}, ${l[0]}</i><span>${E(l[3])}</span><span style="color:#ff8a2a!important;margin-top:4px">📅 ${E(l[4])}</span></button>`;};
window.lhLightsState=function(code){
  const out=document.getElementById('lhLightsOut'); if(!out) return;
  const L=code?LIGHTS.filter(l=>l[0]===code):LIGHTS.filter(l=>['drive','race'].includes(l[7])&&/Speedway|Raceway|Motorsports|Freedom/.test(l[2]));
  const nm=STN[code]||'';
  out.innerHTML=`<div class="learnGrid">${L.map(card).join('')}${code?`<button class="learnCard" onclick="openLink('${q('drive-through Christmas lights '+nm)}')"><b>More light shows in ${E(nm)}</b><i>web search</i><span>Parks, zoos, fairgrounds and neighborhood shows near you.</span></button>`:''}</div>
   ${code&&!L.length?'<div class="small-note" style="margin-top:6px">No hand-checked shows for this state yet - try the search card.</div>':''}`;
};
window.csRender_lights=function(){
  const el=document.getElementById('csLights'); if(!el||el.dataset.done) return; el.dataset.done=1;
  el.innerHTML=`<div class="lhNote">Racetracks turn into Christmas light shows every winter, and you drive your own car around the track! Pick a state, or see the racetrack shows below. Dates checked Dec 20, 2026. Confirm with the venue before you go.</div>
  <div class="lhState"><select onchange="lhLightsState(this.value)" aria-label="Choose a state"><option value="">🏁 Racetrack light shows (all states)</option>${Object.entries(STN).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
  <div id="lhLightsOut"></div>
  <div class="disclaimer">Drive-thru tips: headlights on low or parking lights only, keep it slow, and tune the radio to the show\u2019s station for music. Kids stay buckled in.</div>`;
  lhLightsState('');
};
/* show the tab only in the holiday season */
window.lhSeasonTabs=function(){
  const d=new Date(), m=d.getMonth()+1, day=d.getDate(), on=(m===11&&day>=15)||m===12||(m===1&&day<=10);
  const b=document.querySelector('#csTabs button[data-p="lights"]'); if(b) b.hidden=!on;
};
document.addEventListener('DOMContentLoaded',lhSeasonTabs); lhSeasonTabs();
})();

/* ================= LINKS & TOOLS hub (mags, tool trucks, brands, Japanese tools, reviewers, tool news) ================= */
(function(){
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const q=t=>'https://www.google.com/search?q='+encodeURIComponent(t);
const yt=t=>'https://www.youtube.com/results?search_query='+encodeURIComponent(t);
const G=[
 ['📰 Car Magazines & News',[
  ['MotorTrend','reviews · buyer\u2019s guides','https://www.motortrend.com'],['Car and Driver','10Best · road tests','https://www.caranddriver.com'],['Road & Track','performance · racing','https://www.roadandtrack.com'],['Hagerty Media','classics · values','https://www.hagerty.com/media/'],['The Drive','news · tech · war zone','https://www.thedrive.com'],['Autoweek','news · motorsports','https://www.autoweek.com'],['Motor1','news · spy shots','https://www.motor1.com'],['Jalopnik','car culture','https://www.jalopnik.com'],['Automotive News','the industry\u2019s paper','https://www.autonews.com'],['Hemmings','classics · marketplace','https://www.hemmings.com'],['Hot Rod','builds · how-tos','https://www.hotrod.com'],['Grassroots Motorsports','budget racing · autocross','https://grassrootsmotorsports.com'],['Classic Motorsports','vintage racing','https://classicmotorsports.com'],['Speedhunters','car culture photos','https://www.speedhunters.com'],['PTEN / Vehicle Service Pros','the tech\u2019s trade mag','https://www.vehicleservicepros.com'],['Popular Mechanics - Cars','how it works','https://www.popularmechanics.com/cars/']]],
 ['🔎 Shopping & Safety Research',[
  ['Edmunds','prices · reviews','https://www.edmunds.com'],['Kelley Blue Book','what it\u2019s worth','https://www.kbb.com'],['IIHS crash ratings','safest cars','https://www.iihs.org/ratings'],['FuelEconomy.gov','real MPG · costs','https://www.fueleconomy.gov'],['Consumer Reports - Cars','reliability','https://www.consumerreports.org/cars/']]],
 ['🚚 Tool Trucks (they come to the shop)',[
  ['Snap-on','tools · scan tools · boxes','https://www.snapon.com'],['Mac Tools','tools · boxes','https://www.mactools.com'],['Matco Tools','tools · scan tools','https://www.matcotools.com'],['Cornwell Tools','tools · boxes','https://www.cornwelltools.com']]],
 ['🔧 Pro Tool Brands (online & stores)',[
  ['GEARWRENCH','ratchets · wrenches','https://www.gearwrench.com'],['Tekton','hand tools · lifetime warranty','https://www.tekton.com'],['ICON (Harbor Freight)','tool-truck look, lower price','https://www.harborfreight.com'],['Capri Tools','ratchets · impact sockets','https://capritools.com'],['Sunex','impact sockets · shop gear',q('Sunex Tools')],['Milwaukee','cordless · impacts','https://www.milwaukeetool.com'],['DeWalt','cordless','https://www.dewalt.com'],['FLEX Power Tools','cordless · high torque','https://www.flexpowertools.com'],['Knipex','pliers (Germany)','https://www.knipex.com'],['Wera','screwdrivers · ratchets (Germany)','https://www.wera.de'],['Wright Tool','made in USA','https://www.wrighttool.com'],['Würth tool shop','hand tools','https://www.wurthtool.com']]],
 ['🇯🇵 Japanese Tools (the hot new thing)',[
  ['Ko-ken USA','sockets · ratchets · official US store','https://kokenusa.com'],['KTC','wrenches · sockets',q('KTC tools Japan')],['TONE','sockets · torque tools',q('TONE tools Japan')],['Vessel','screwdrivers · bits',q('Vessel tools Japan screwdrivers')],['Engineer','pliers · screw removers',q('Engineer Inc Japan tools pliers')],['Hozan','pliers · bike tools',q('Hozan tools Japan')],['Fujiya','pliers · cutters',q('Fujiya tools Japan pliers')],['Tohnichi','torque wrenches',q('Tohnichi torque wrench')]]],
 ['🛒 Tool Stores',[
  ['Acme Tools','big brands · free shipping deals','https://www.acmetools.com'],['International Tool','pro tools','https://www.internationaltool.com'],['Northern Tool','shop gear · generators','https://www.northerntool.com'],['Harbor Freight','budget + ICON','https://www.harborfreight.com']]],
 ['📺 Tool Testers on YouTube',[
  ['Project Farm','side-by-side tool tests',yt('Project Farm')],['Torque Test Channel','impact wrench showdowns',yt('Torque Test Channel')],['Tool Review Zone','new tool reviews',yt('Tool Review Zone')]]]
];
window.csRender_links=function(){
  const el=document.getElementById('csLinksHub'); if(!el) return;
  if(!el.dataset.done){ el.dataset.done=1;
    el.innerHTML=`<h3>🧰 Latest Tool News</h3><div class="tnList" id="toolNews"></div>`+
      G.map(([h,L])=>`<h3>${h}</h3><div class="lkGrid">${L.map(([n,d,u])=>`<button onclick="openLink('${u.replace(/'/g,'%27')}')">${E(n)}<small>${E(d)}</small></button>`).join('')}</div>`).join('')+
      `<div class="disclaimer">Brand links go to each company\u2019s own site. Tool prices and warranties vary - check the details before you buy.</div>`;
  }
  const N=((window.DG_NEWS||{}).items||[]).filter(i=>(i.b||[]).includes('tools')).slice(0,6), box=document.getElementById('toolNews');
  if(box) box.innerHTML=N.length?N.map(i=>`<button class="tnRow" onclick="openLink('${String(i.url).replace(/'/g,'%27')}')">${E(i.title)}<small>${E(i.source||'')} · ${E(i.date||'')}</small></button>`).join(''):'<div class="small-note">The news robot just started hunting for tool news. Headlines show up here after its next run.</div>';
};
})();

/* ================= PARTS BY BRAND (top parts/aftermarket stores for each make) ================= */
(function(){
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const q=t=>'https://www.google.com/search?q='+encodeURIComponent(t);
const P=[
 ['ford','🐎 Ford / Mustang / Bronco',[
  ['CJ Pony Parts','Mustang, Bronco, F-150 · how-to videos','https://www.cjponyparts.com'],['AmericanMuscle','Mustang specialist','https://www.americanmuscle.com'],['Late Model Restoration (LMR)','Mustang, F-150, Bronco','https://www.lmr.com'],['National Parts Depot','classic Mustang & Ford restoration','https://www.npdlink.com'],['Ford Parts Giant','genuine Ford parts at discount prices','https://www.fordpartsgiant.com'],['Ford Performance Parts','factory crate engines & parts',q('Ford Performance Parts official')]]],
 ['gm','🏁 Chevy / GM / Corvette',[
  ['Summit Racing','everything GM performance','https://www.summitracing.com'],['Speedway Motors','hot rod & classic Chevy','https://www.speedwaymotors.com'],['Classic Industries','Camaro, Chevelle, Nova, Impala restoration','https://www.classicindustries.com'],['Eckler\u2019s','Corvette specialist','https://www.ecklers.com'],['Chevrolet Performance','factory LS/LT crate engines',q('Chevrolet Performance parts crate engines')]]],
 ['mopar','😈 Mopar / Dodge / Chrysler',[
  ['Direct Connection','Dodge factory performance parts',q('Direct Connection Dodge performance parts')],['AmericanMuscle','Challenger & Charger parts','https://www.americanmuscle.com'],['Year One','classic Mopar restoration','https://www.yearone.com'],['Classic Industries','Mopar restoration','https://www.classicindustries.com'],['JEGS','drag racing & Mopar performance','https://www.jegs.com']]],
 ['jeep','🏔️ Jeep / Off-road',[
  ['ExtremeTerrain','Wrangler & Gladiator','https://www.extremeterrain.com'],['Quadratec','Jeep parts since 1988','https://www.quadratec.com'],['Morris 4x4 Center','Jeep specialist',q('Morris 4x4 Center Jeep parts')],['4 Wheel Parts','off-road for all makes','https://www.4wheelparts.com']]],
 ['trucks','🛻 Trucks (F-150, Silverado, Ram, Tacoma)',[
  ['AmericanTrucks','F-150, Silverado, Ram, Super Duty','https://www.americantrucks.com'],['RealTruck','bed covers, steps, lights','https://www.realtruck.com'],['4 Wheel Parts','lift kits, tires, wheels','https://www.4wheelparts.com']]],
 ['ev','⚡ Tesla / EV',[
  ['Unplugged Performance','Tesla performance & styling','https://www.unpluggedperformance.com'],['EVANNEX','Tesla accessories','https://evannex.com'],['Tesla Shop','official Tesla parts & chargers','https://shop.tesla.com']]],
 ['vw','🇩🇪 VW / Audi',[
  ['ECS Tuning','VW, Audi, BMW, Mercedes, Porsche','https://www.ecstuning.com'],['FCP Euro','European parts, lifetime replacement','https://www.fcpeuro.com'],['034Motorsport','VW & Audi performance','https://www.034motorsport.com'],['Deutsche Auto Parts','VW & Audi OEM + aftermarket',q('Deutsche Auto Parts VW Audi')]]],
 ['bmw','🇩🇪 BMW / MINI',[
  ['Turner Motorsport','BMW performance & parts','https://www.turnermotorsport.com'],['BimmerWorld','BMW racing & street parts','https://www.bimmerworld.com'],['FCP Euro','BMW maintenance parts','https://www.fcpeuro.com'],['Outmotoring','MINI specialist',q('Outmotoring MINI parts')]]],
 ['merc','🇩🇪 Mercedes / Porsche',[
  ['Pelican Parts','Porsche, Mercedes, BMW + DIY articles','https://www.pelicanparts.com'],['FCP Euro','Mercedes & Porsche parts','https://www.fcpeuro.com'],['Suncoast Porsche Parts','Porsche specialist',q('Suncoast Porsche Parts')]]],
 ['euro','🇸🇪 Volvo / other European',[
  ['FCP Euro','started as a Volvo specialist','https://www.fcpeuro.com'],['IPD','Volvo performance & parts since 1963',q('IPD Volvo parts')],['Pelican Parts','European makes','https://www.pelicanparts.com']]],
 ['toyota','🇯🇵 Toyota / Lexus',[
  ['Toyota & Lexus genuine parts','dealer parts online',q('Toyota genuine parts online official')],['RallySport Direct','Toyota GR86/Supra/GR Corolla','https://www.rallysportdirect.com'],['4 Wheel Parts','Tacoma & 4Runner off-road','https://www.4wheelparts.com']]],
 ['honda','🇯🇵 Honda / Acura',[
  ['Hybrid Racing','Honda & Acura performance','https://www.hybrid-racing.com'],['Honda & Acura genuine parts','dealer parts online',q('Honda genuine parts online official')],['RallySport Direct','Civic Type R & Si','https://www.rallysportdirect.com']]],
 ['nissan','🇯🇵 Nissan / Infiniti',[
  ['Z1 Motorsports','Z cars, G35/G37, Q50/Q60','https://www.z1motorsports.com'],['Enjuku Racing','Nissan performance',q('Enjuku Racing Nissan parts')],['Nissan genuine parts','dealer parts online',q('Nissan genuine parts online official')]]],
 ['subaru','🇯🇵 Subaru / Mazda',[
  ['RallySport Direct','Subaru WRX/STI specialist','https://www.rallysportdirect.com'],['Flyin\u2019 Miata','Mazda Miata specialist','https://www.flyinmiata.com'],['Subaru genuine parts','dealer parts online',q('Subaru genuine parts online official')]]],
 ['korea','🇰🇷 Hyundai / Kia / Genesis',[
  ['RallySport Direct','Elantra N, Veloster N, Kona N','https://www.rallysportdirect.com'],['Hyundai genuine parts','dealer parts online',q('Hyundai genuine parts online official')],['Kia genuine parts','dealer parts online',q('Kia genuine parts online official')]]],
 ['china','🇨🇳 Chinese brands',[
  ['Volvo & Polestar (Geely-owned)','FCP Euro covers Volvo','https://www.fcpeuro.com'],['Lotus (Geely-owned)','official site',q('Lotus Cars USA official')]]],
 ['all','🔧 All makes / used parts',[
  ['RockAuto','huge catalog, low prices','https://www.rockauto.com'],['Summit Racing','performance, all makes','https://www.summitracing.com'],['JEGS','performance, all makes','https://www.jegs.com'],['Car-Part.com','used parts from salvage yards',q('car-part.com used auto parts search')],['LKQ Pick Your Part','pull your own parts',q('LKQ Pick Your Part')]]]
];
let pick='ford';
window.lhParts=k=>{pick=k;window.csRender_parts();};
window.csRender_parts=function(){
  const el=document.getElementById('csParts'); if(!el) return;
  const g=P.find(p=>p[0]===pick)||P[0];
  el.innerHTML=`<div class="lhNote">The go-to parts stores for each brand: the "CJ Pony Parts" of every make. Pick a brand.</div>
  <div class="lhChips">${P.map(p=>`<button class="${p[0]===pick?'on':''}" onclick="lhParts('${p[0]}')">${p[1]}</button>`).join('')}</div>
  <div class="learnGrid">${g[2].map(([n,d,u])=>`<button class="learnCard" onclick="openLink('${u.replace(/'/g,'%27')}')"><b>${E(n)}</b><span>${E(d)}</span></button>`).join('')}</div>
  ${pick==='china'?'<div class="small-note" style="margin-top:8px">Chinese brands like BYD, Geely, Chery and Xiaomi aren\u2019t sold in the U.S. right now, so there\u2019s almost no U.S. parts aftermarket for them yet. Volvo, Polestar and Lotus are owned by Geely.</div>':''}
  <div class="disclaimer">Store links go to each company\u2019s own site. Double-check fitment by year, make, model and engine before you order.</div>`;
};
})();
