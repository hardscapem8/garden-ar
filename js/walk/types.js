// What can be asked for on a site walk, and the published Australian price ranges used
// when Stock Book has no product. All prices include GST: [low, typical, high].
export const SRC={
 wtd:['What\'s The Damage, landscaping','https://whatsthedamage.com.au/landscaping-cost/'],
 pave:['Tools Hub Pro, paving','https://toolshubpro.com.au/tools/paving-cost-calculator.html'],
 turf:['Leadkit, turf','https://www.leadkit.com.au/blog/turf-installation-cost-per-square-metre-australia-2026'],
 syn:['Leadkit, artificial grass','https://www.leadkit.com.au/blog/how-much-does-artificial-grass-cost'],
 deck:['The Trades Playbook, decks','https://thetradesplaybook.com/guides/deck-cost-australia'],
 wall:['BuilderConnect, retaining walls','https://builderconnectau.com/cost-of-building-retaining-walls-australia/'],
 stone:['Yakka Labour, retaining walls','https://yakkalabour.com.au/cost-guides/retaining-wall-cost/'],
 fence:['What\'s The Damage, fencing','https://whatsthedamage.com.au/fencing-cost/'],
 cfence:['What\'s The Damage, Colorbond','https://whatsthedamage.com.au/fencing-cost/colorbond-fencing/'],
 patio:['What\'s The Damage, patios','https://whatsthedamage.com.au/patio-cost/'],
 pool:['What\'s The Damage, pools','https://whatsthedamage.com.au/pool-construction-cost/'],
 perth:['Landscapes WA price guide','https://landscapeswa.com.au/blog/landscaping-cost-perth/'],
 fire:['NT Designs, fire pits','https://ntdesigns.com.au/outdoor-and-landscaping/fire-pit-cost-australia/'],
 cook:['BuildPilot, outdoor kitchens','https://buildpilot.com.au/learn/outdoor-kitchens'],
 sail:['Going Rate, shade sails','https://goingrate.com.au/outdoor/shade-sail-cost'],
 pond:['Going Rate, garden ponds','https://goingrate.com.au/outdoor/garden-pond-cost'],
 sand:['Going Rate, sandpits','https://goingrate.com.au/outdoor/sandpit-cost'],
 edge:['Sydney Landscaping, garden edging','https://sydneylandscaping.au/garden-bed-edging-sydney/'],
 gravel:['Living Green Outdoors, gravel','https://livinggreenoutdoors.com.au/pebble-gravel-landscaping-ideas/'],
 plant:['The Quote Yard, planting','https://www.thequoteyard.com.au/services/tree-shrub-planting-cost-nsw'],
 steps:['The Quote Yard, landscaping','https://www.thequoteyard.com.au/services/landscaping-cost-geelong-surf-coast-vic'],
 drain:['Going Rate, French drains','https://goingrate.com.au/trades/french-drain-cost'],
 shed:['Leadkit, sheds','https://www.leadkit.com.au/blog/shed-cost-australia-2026'],
 tree:['YourMateBook, tree removal','https://www.yourmatebook.com.au/guides/tree-removal-cost'],
 conc:['Concreter Finder, concrete removal','https://concreterfinder.com/services/concrete-removal-replacement/'],
 dig:['FlowSpec, excavation','https://flowspec.com.au/how-to-quote-excavation-earthmoving-jobs'],
 access:['Leadkit, paving','https://www.leadkit.com.au/blog/paving-cost-per-square-metre-australia-2026']};

// Each option has either all:[l,t,h] (supply and install together) or sup + inst.
// sb = the Stock Book group to look for. alt = install rate to use when the product comes from Stock Book.
// dig = metres dug out per unit, for the soil allowance. est:1 marks a labour split worked out from a published total.
const H=[55,160,330]; // one to three landscaper hours at $55, $80 and $110
export const TYPES={
 synth:{n:'Synthetic lawn',u:'m²',re:/(synthetic|artificial|fake|astro)\s?(turf|grass|lawn)?|putting green/,dig:.1,o:[{n:'Synthetic turf',sup:[20,45,70],inst:[30,45,60],sb:'synth',s:'syn'}]},
 turf:{n:'Natural lawn',u:'m²',re:/\b(turf|lawn|grass(?! tree)|kikuyu|buffalo|couch(?! grass tree)|sir walter|fescue)\b/,dig:.1,o:[{n:'Natural turf',sup:[8,14,25],inst:[18,32,45],sb:'natural',s:'turf'}]},
 poolfence:{n:'Pool fence',u:'m',re:/pool fenc\w*/,dig:.02,o:[{n:'Glass',all:[350,475,600],s:'pool'},{n:'Aluminium',re:/alumin/,all:[100,170,250],s:'pool'}]},
 pool:{n:'Swimming pool',u:'ea',re:/\b(swimming |plunge |lap )?pool\b/,dig:45,big:1,o:[{n:'Fibreglass',all:[50000,65000,85000],s:'pool'},{n:'Concrete',re:/concrete/,all:[55000,75000,110000],s:'pool'},{n:'Plunge pool',re:/plunge|small pool/,all:[45000,53000,62000],s:'pool'}],w:'pool'},
 fence:{n:'Fence',u:'m',re:/\b(fence|fencing)\b/,dig:.04,o:[{n:'Colorbond, 1.8 m',all:[80,130,220],s:'cfence'},{n:'Timber paling',re:/timber|paling|wood/,all:[80,110,190],s:'fence'}]},
 gate:{n:'Gate',u:'ea',re:/\bgates?\b/,o:[{n:'Gate',all:[300,500,800],s:'cfence'}]},
 screen:{n:'Privacy screen',u:'ea',re:/\b(privacy |slatted |garden |metal |laser cut )?screen(s|ing)?\b/,o:[{n:'Screen panel',inst:H,sb:'screen',s:'wtd',hr:1}]},
 edge:{n:'Garden edging',u:'m',re:/\b(garden |lawn |steel |metal )?(edging|edge strip|borders?|link ?edge|form ?boss)\b/,o:[{n:'Metal edging',sup:[33,50,66],inst:[44,60,77],sb:'edge',s:'edge'}]},
 wall:{n:'Retaining wall',u:'m²',face:1,re:/\b(retaining|retainer|block|sleeper|garden|limestone|sandstone|feature|stone) walls?\b|\bretaining\b|\bwalls?\b/,dig:.12,o:[{n:'Concrete sleepers',all:[250,450,700],s:'wtd'},{n:'Timber sleepers',re:/timber|pine|wood/,all:[150,300,500],s:'wtd'},{n:'Limestone block',re:/limestone/,all:[350,525,700],s:'stone'},{n:'Sandstone',re:/sandstone/,all:[600,900,1200],s:'stone'},{n:'Concrete block, reinforced',re:/\bblocks?\b|besser|brick/,all:[550,725,900],alt:[330,435,540],sb:'wall',s:'wall',est:1}],w:'wall'},
 deck:{n:'Deck',u:'m²',re:/\b(deck|decking)\b/,dig:.05,o:[{n:'Merbau hardwood',all:[300,420,550],s:'deck'},{n:'Treated pine',re:/pine/,all:[180,260,350],s:'deck'},{n:'Composite',re:/composite|low maintenance/,all:[280,480,700],s:'deck'}]},
 roof:{n:'Patio roof',u:'m²',re:/\b(patio roof|patio cover|verandah?|veranda|carport|covered (area|patio|space)|roof(ed)?( over)?( area)?|undercover( area)?|alfresco roof)\b/,dig:.02,o:[{n:'Flat Colorbond',all:[250,350,600],s:'patio'},{n:'Insulated panel',re:/insulat/,all:[350,550,750],s:'patio'},{n:'Clear roofing',re:/clear|polycarb|laserlite/,all:[220,360,540],s:'patio'}],w:'roof'},
 pergola:{n:'Pergola',u:'ea',re:/\b(pergola|arbou?r|gazebo)\b/,dig:.4,o:[{n:'Timber pergola',all:[5000,9000,16000],s:'perth'}],w:'roof'},
 sail:{n:'Shade sail',u:'ea',re:/\bshade ?(sail|cloth)s?\b|\bsail\b/,dig:.6,o:[{n:'Shade sail with fixings',all:[1000,1950,4000],s:'sail'}],w:'roof'},
 cook:{n:'Outdoor kitchen',u:'ea',re:/\b(outdoor|outside|bbq|barbecue|alfresco) kitchens?\b|\b(bbq|barbecue|barbeque|barbie|pizza oven)( area| bench)?\b/,o:[{n:'BBQ bench',all:[3500,5750,8000],s:'cook'},{n:'Full built-in kitchen',re:/kitchen|sink|fridge/,all:[12000,18500,25000],s:'cook'}],w:'cook'},
 fire:{n:'Fire pit',u:'ea',re:/\bfire ?(pit|place|bowl)s?\b/,dig:.4,o:[{n:'Built-in masonry',all:[1200,2350,3500],s:'fire'},{n:'Fire pit area with paving',re:/area|seating|seats/,all:[3000,5000,8000],s:'perth'}],w:'fire'},
 water:{n:'Water feature',u:'ea',re:/\b(water feature|fountain|waterfall|pond|water wall)\b/,dig:.6,o:[{n:'Wall or bowl feature',all:[3000,5500,8000],s:'perth'},{n:'Pond with filter',re:/pond|fish/,all:[3000,6500,10000],s:'pond'}],w:'water'},
 light:{n:'Garden lights',u:'set',re:/\b(garden |outdoor |path |festoon |feature |up ?|spot ?)?light(s|ing)?\b/,o:[{n:'Low-voltage set, 8 to 12 lights',all:[2500,4000,6000],s:'perth'}],w:'light'},
 water2:{n:'Irrigation',u:'system',re:/\b(irrigation|sprinklers?|reticulation|drippers?|drip (system|line)|watering system)\b/,o:[{n:'Automatic, front and back',all:[2500,4000,6000],s:'wtd'},{n:'Drip zone for garden beds',re:/drip/,all:[800,1400,2200],s:'wtd'}]},
 veg:{n:'Raised garden bed',u:'ea',re:/\b(veggie|vegie|vegetable|veg|herb|raised) (patch|gardens?|beds?|planters?|boxes|box)( beds?)?\b|\bplanter ?box(es)?\b/,o:[{n:'Steel planter kit',inst:H,sb:'planter',s:'wtd',hr:1}],w:'veg'},
 ring:{n:'Garden ring or planter',u:'ea',re:/\b(garden|tree|steel|corten) rings?\b|\bplanters?\b/,o:[{n:'Steel ring',inst:H,sb:'ring',s:'wtd',hr:1}]},
 shed:{n:'Garden shed',u:'ea',re:/\b(garden |tool |storage )?shed\b/,dig:.9,o:[{n:'About 3 x 3 m with slab',all:[4500,6000,7500],s:'shed'}]},
 steps:{n:'Steps',u:'step',re:/\b(steps|stairs|staircase)\b/,dig:.1,o:[{n:'Sleeper or stone',all:[250,475,700],s:'steps'}]},
 sandpit:{n:'Sandpit',u:'ea',re:/\bsand ?pit\b/,dig:.6,o:[{n:'Built timber sandpit',all:[600,900,1200],s:'sand'}],w:'play'},
 play:{n:'Play equipment',u:'ea',re:/\b(play (area|ground|equipment|space)|playground|cubby( house)?|swing( set)?s?|trampoline|slide)\b/,o:[{n:'Play equipment'}],w:'play'},
 drain:{n:'Drainage',u:'m',re:/\b(ag|agi|french|spoon|strip)? ?(drain|drainage|drains)\b/,dig:.12,o:[{n:'Ag drain in gravel',all:[60,90,120],s:'drain'}]},
 hedge:{n:'Hedge',u:'m',re:/\b(hedge|hedging|hedges|screening plants?)\b/,dig:.1,o:[{n:'200 mm pots, planted',all:[80,110,150],s:'plant'},{n:'Advanced, instant screen',re:/advanced|instant|mature/,all:[200,300,400],s:'plant'}]},
 tree:{n:'Tree',u:'ea',re:/\b(trees?|palms?|jacaranda|magnolia|maple|lemon|olive)\b/,dig:.3,o:[{n:'Small tree, planted',all:[150,275,400],s:'plant'},{n:'Medium tree, planted',re:/medium|advanced/,all:[400,800,1200],s:'plant'},{n:'Advanced tree, planted',re:/large|big|mature/,all:[1200,2100,3000],s:'plant'}]},
 gravel:{n:'Gravel or pebbles',u:'m²',re:/\b(gravel|pebbles?|crushed (rock|granite)|stones?(?! wall)|river ?stones?|granite sand|decomposed granite)\b/,dig:.05,o:[{n:'Decorative stone, 50 mm',all:[35,52,70],alt:[30,42,55],sb:'gravel',deep:.05,s:'gravel',est:1}]},
 mulch:{n:'Mulch',u:'m²',re:/\b(mulch|bark|wood ?chips?)\b/,o:[{n:'Mulch, 75 mm',all:[8,14,24],alt:[4,7,12],sb:'mulch',deep:.075,s:'wtd',est:1}]},
 concrete:{n:'Concrete',u:'m²',re:/\b(concrete|exposed aggregate|driveway|slab)( path| slab| driveway| area)?\b/,dig:.2,o:[{n:'Plain concrete',all:[75,112,150],s:'conc'},{n:'Exposed aggregate',re:/exposed|aggregate/,all:[120,160,200],s:'conc'}]},
 paving:{n:'Paving',u:'m²',re:/\b(paving|pavers?|paved( area)?|patio|entertaining area|entertainment area|outdoor (area|dining)|alfresco|path(way)?|walkway|stepping stones?|steppers)\b/,loose:/^(patio|path(way)?|walkway|entertain\w* area|outdoor (area|dining)|alfresco)$/,dig:.2,o:[{n:'Concrete pavers',sup:[45,62,80],inst:[70,85,100],sb:'paver',s:'pave'},{n:'Clay or brick pavers',re:/brick|clay/,sup:[60,85,110],inst:[90,115,140],sb:'clay',s:'pave'},{n:'Sandstone',re:/sandstone|natural stone|travertine/,sup:[120,160,200],inst:[100,125,150],s:'pave'}]},
 bed:{n:'Garden bed',u:'m²',re:/\b((garden|flower|plant) ?beds?|gardens?|planting|plants|shrubs|bushes|natives|flowers|roses|succulents)\b/,o:[{n:'Soil, plants, edging and mulch',all:[50,100,180],s:'wtd'}]},
 seat:{n:'Seating or bench',u:'ea',re:/\b(bench seat|bench|seating|seats?|day ?bed|hammock)\b/,o:[{n:'Seating'}]},
 spa:{n:'Spa',u:'ea',re:/\b(spa|hot tub|jacuzzi)\b/,o:[{n:'Spa'}]},
 tank:{n:'Water tank',u:'ea',re:/\b(water|rain ?water) tanks?\b/,o:[{n:'Water tank'}]},
 line:{n:'Clothesline',u:'ea',re:/\b(clothes ?line|washing line|hills hoist)\b/,o:[{n:'Clothesline'}]},
 other:{n:'Other',u:'ea',re:null,o:[{n:'Priced by you'}]},
 // Taking things out
 xconcrete:{n:'Remove concrete or paving',u:'m²',re:null,o:[{n:'Broken up and taken away',all:[30,60,100],s:'conc'}]},
 xlawn:{n:'Remove lawn',u:'m²',re:null,o:[{n:'Strip old lawn'}]},
 xfence:{n:'Remove fence',u:'m',re:null,o:[{n:'Old fence taken away',all:[15,30,50],s:'cfence'}]},
 xtree:{n:'Remove tree',u:'ea',re:null,o:[{n:'5 to 10 m tall',all:[800,1500,2500],s:'tree'},{n:'Under 5 m',re:/small|little|shrub|bush/,all:[250,500,800],s:'tree'},{n:'10 to 20 m tall',re:/big|large|huge|tall/,all:[2000,3500,5000],s:'tree'}]},
 xstump:{n:'Grind stump',u:'ea',re:null,o:[{n:'30 to 60 cm stump',all:[250,350,500],s:'tree'}]},
 xother:{n:'Remove item',u:'ea',re:null,o:[{n:'Priced by you'}]}};
// Which name wins when a phrase could mean two things.
export const ORDER=['synth','poolfence','water2','drain','veg','ring','shed','cook','fire','water','tank','light','sandpit','edge','wall','hedge','roof','sail','pergola','screen','gate','steps','play','line','spa','deck','pool','fence','tree','turf','mulch','gravel','concrete','paving','bed','seat'];
export const REMOVE={concrete:'xconcrete',paving:'xconcrete',turf:'xlawn',fence:'xfence',poolfence:'xfence',tree:'xtree',hedge:'xtree'};

export const SOILS={
 unknown:{n:'Not checked yet',dig:null,note:'Soil not checked. The estimate assumes loam. Dig a test hole before quoting.'},
 sand:{n:'Sand',dig:[40,52,65],sw:1.15,tip:[50,65,80],note:'Sand digs easily but needs good compaction, and walls and paving need firm edges.'},
 loam:{n:'Loam or mixed soil',dig:[50,62,75],sw:1.2,tip:[50,65,80],note:'Standard digging.'},
 clay:{n:'Clay',dig:[60,75,90],sw:1.32,tip:[60,75,90],note:'Clay holds water, so plan drainage behind walls and under lawn.'},
 reactive:{n:'Reactive or heavy clay',dig:[80,100,120],sw:1.37,tip:[60,75,90],note:'Reactive clay moves with moisture. Get the site classified to AS 2870 before slabs, walls or a pool. The base may need to be deeper.'},
 soft:{n:'Limestone or soft rock',dig:[100,130,160],sw:1.5,tip:[50,65,80],note:'Expect a rock breaker. Post holes and pools take longer.'},
 rock:{n:'Hard rock',dig:[150,200,250],sw:1.65,tip:[50,65,80],note:'Rock breaking needed. Get a digging quote before pricing the job.'},
 fill:{n:'Fill or unknown ground',dig:null,note:'Uncontrolled fill needs an engineer before anything is built on it. No soil allowance has been added.'}};
export const ACCESS={easy:{n:'Machine access, over 1.5 m'},tight:{n:'Tight, barrow or mini machine',add:[10,17,25],note:'Tight access adds $10 to $25 a square metre to paved, concrete, deck and lawn areas.'},none:{n:'Hand carry only',add:[10,17,25],note:'Hand carry only. The tight-access allowance is included, but labour will likely be higher. Check on site.'}};
export const SLOPES={flat:{n:'Flat',pct:0},some:{n:'Some fall',pct:10,note:'10% added to installation for a sloping site.'},steep:{n:'Steep',pct:20,note:'20% added to installation for a steep site. It may also need retaining or an engineer.'}};
