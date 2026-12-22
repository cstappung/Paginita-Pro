var Lf=Object.create;var lu=Object.defineProperty;var Ff=Object.getOwnPropertyDescriptor;var Nf=Object.getOwnPropertyNames;var Uf=Object.getPrototypeOf,Of=Object.prototype.hasOwnProperty;var Bf=(n,e)=>()=>{try{return e||n((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}};var zf=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of Nf(e))!Of.call(n,a)&&a!==t&&lu(n,a,{get:()=>e[a],enumerable:!(i=Ff(e,a))||i.enumerable});return n};var kf=(n,e,t)=>(t=n!=null?Lf(Uf(n)):{},zf(e||!n||!n.__esModule?lu(t,"default",{value:n,enumerable:!0}):t,n));var xf=Bf((gf,nc)=>{(function(n,e){let t=e();typeof nc=="object"&&nc.exports?nc.exports=t:n.ProdropMotor=t})(typeof globalThis<"u"?globalThis:gf,function(){"use strict";let n=[["angel-abusleme","Angel Abusleme","esmeralda"],["christian-oberli","Christian Oberli","sakura"],["claudia-prieto","Claudia Prieto","fuego_carmesi"],["cristian-garces","Cristian Garces","hielo_cristal"],["cristian-tejos","Cristian Tejos","tormenta_electrica"],["david-watts","David Watts","dorado_solar"],["felipe-nunez","Felipe Nu\xF1ez","platino_magenta"],["felix-rojasv2","Felix Rojas","sombra_obsidiana"],["javier-pereda-torres","Javier Pereda Torres","galaxia"],["marilyn-cruces","Marilyn Cruces","oceano_abisal"],["mario-gac","Mario Gac","perla_opalo"],["miguel-gutierrez","Miguel Gutierrez","neon_cyber"],["pablo-irarrazaval","Pablo Irarrazaval","neon_cyber"],["rene-botnar","Rene Botnar","fuego_carmesi"],["rodrigo-cadiz","Rodrigo Cadiz","oceano_abisal"],["rolando-dunner","Rolando Dunner","sakura"],["tito-arevalo","Tito Arevalo","perla_opalo"]],e={esmeralda:["Esmeralda","#3dffa0"],sakura:["Sakura","#ff9bd2"],fuego_carmesi:["Fuego Carmes\xED","#ff5a2e"],hielo_cristal:["Hielo Cristal","#9be9ff"],tormenta_electrica:["Tormenta El\xE9ctrica","#ffe74a"],dorado_solar:["Dorado Solar","#ffc23a"],platino_magenta:["Platino Magenta","#ff5ae0"],sombra_obsidiana:["Sombra Obsidiana","#a678ff"],galaxia:["Galaxia","#8f8bff"],oceano_abisal:["Oc\xE9ano Abisal","#38d0ff"],perla_opalo:["Perla \xD3palo","#ffeacc"],neon_cyber:["Ne\xF3n Cyber","#4dff72"]},t=[{key:"common",label:"Com\xFAn",sym:"\u25CF",color:"#dfe3ee",w:8e3},{key:"rare",label:"Rara",sym:"\u25C6",color:"#5cc8ff",w:1740},{key:"epic",label:"\xC9pica",sym:"\u2605",color:"#c26bff",w:240},{key:"legend",label:"Legendaria",sym:"\u2605\u2605",color:"#ffcc3d",w:20}],i=[{key:"original",tier:0,label:"Original"},{key:"dibujo",tier:0,label:"Dibujo"},{key:"anime",tier:0,label:"Anime Tit\xE1n"},{key:"calvo",tier:1,label:"Calvo"},{key:"simpson",tier:1,label:"Springfield"},{key:"gta",tier:2,label:"Los Santos"},{key:"cyberpunk",tier:2,label:"Cyberpunk"},{key:"casino",tier:2,label:"High Roller"},{key:"shiny",tier:3,label:"Shiny"},{key:"starwars",tier:2,label:"Star Wars"}],a=["comunes","raras","epicas","legendarias"],s=153,r=[["resistencia","Resistencia","Pasivo"],["condensador-electrolitico","Electrol\xEDtico","Pasivo"],["inductor-toroidal","Inductor Toroidal","Pasivo"],["led","LED","Optoelectr\xF3nico"],["transistor-bjt","Transistor BJT","Activo"],["mosfet-potencia","MOSFET","Activo"],["timer-555","Timer 555","Integrado"],["microcontrolador","Microcontrolador","Integrado"],["fotoresistencia-ldr","Fotorresistencia","Sensor"],["sensor-ultrasonico","Sensor Ultras\xF3nico","Sensor"],["condensador-ceramico","Cer\xE1mico","Pasivo"],["potenciometro","Potenci\xF3metro","Pasivo"],["cristal-oscilador","Cristal de Cuarzo","Pasivo"],["diodo-rectificador","Diodo Rectificador","Activo"],["mosfet-sic-to247","MOSFET SiC","Activo"],["gate-driver","Gate Driver","Integrado"],["amplificador-operacional","Op-Amp","Integrado"],["regulador-7805","Regulador 7805","Integrado"],["esp32","ESP32","Integrado"],["transformador-laminado","Transformador","Magn\xE9tico"],["transformador-ferrita","Trafo de Ferrita","Magn\xE9tico"],["sensor-temperatura-humedad","Sensor de Humedad","Sensor"],["sensor-pir","Sensor PIR","Sensor"],["rele","Rel\xE9","Electromec\xE1nico"],["sensor-imu","IMU 6 Ejes","Sensor"]],o=[{key:"realista",tier:0,label:"Realista",color:"#dfe3ee"},{key:"bioware",tier:0,label:"Bioware",color:"#c9a27e"},{key:"esquematico",tier:0,label:"Esquem\xE1tico",color:"#7fb4ff"},{key:"pixelart",tier:1,label:"Pixel Art",color:"#ff9f43"},{key:"void",tier:1,label:"Void",color:"#9d7bff"},{key:"belico",tier:1,label:"B\xE9lico",color:"#9fb35a"},{key:"halloween",tier:2,label:"Halloween",color:"#ff8a1f"},{key:"dieciochero",tier:2,label:"Dieciochero",color:"#ff4b5c"},{key:"arcano",tier:2,label:"Arcano",color:"#b86bff"},{key:"quemado",tier:3,label:"Quemado",color:"#ff5a1f",peso:3},{key:"navidad",tier:3,label:"Navidad",color:"#4dffb0",peso:1}],l=[["realmadrid","courtois","Courtois","POR",1,"BE"],["realmadrid","lunin","Lunin","POR",13,"UA"],["realmadrid","asencio","Asencio","DEF",2,"ES"],["realmadrid","militao","E. Milit\xE3o","DEF",3,"BR"],["realmadrid","huijsen","Huijsen","DEF",4,"ES"],["realmadrid","trent","Trent","DEF",12,"ENG"],["realmadrid","konate","Konat\xE9","DEF",16,"FR"],["realmadrid","cucurella","Cucurella","DEF",17,"ES"],["realmadrid","carreras","\xC1. Carreras","DEF",18,"ES"],["realmadrid","rudiger","R\xFCdiger","DEF",22,"DE"],["realmadrid","mendy","F. Mendy","DEF",23,"FR"],["realmadrid","dumfries","Dumfries","DEF",24,"NL"],["realmadrid","bellingham","Bellingham","MED",5,"ENG"],["realmadrid","camavinga","Camavinga","MED",6,"FR"],["realmadrid","valverde","Fede Valverde","MED",8,"UY"],["realmadrid","tchouameni","Tchouameni","MED",14,"FR"],["realmadrid","arda-guler","Arda G\xFCler","MED",15,"TR"],["realmadrid","bernardo","Bernardo","MED",20,"PT"],["realmadrid","vini-jr","Vini Jr.","DEL",7,"BR"],["realmadrid","endrick","Endrick","DEL",9,"BR"],["realmadrid","mbappe","Mbapp\xE9","DEL",10,"FR"],["realmadrid","rodrygo","Rodrygo","DEL",11,"BR"],["realmadrid","espi","C. Esp\xED","DEL",19,"ES"],["realmadrid","brahim","Brahim","DEL",21,"MA"],["realmadrid","yan-diomande","Yan Diomande","DEL",25,"CI"],["barcelona","joan-garcia","Joan Garc\xEDa","POR",1,"ES"],["barcelona","szczesny","Szcz\u0119sny","POR",13,"PL"],["barcelona","livakovic","Livakovi\u0107","POR",25,"HR"],["barcelona","cancelo","Jo\xE3o Cancelo","DEF",2,"PT"],["barcelona","balde","Balde","DEF",3,"ES"],["barcelona","cubarsi","Cubars\xED","DEF",5,"ES"],["barcelona","christensen","Christensen","DEF",15,"DK"],["barcelona","gerard-martin","Gerard Mart\xEDn","DEF",18,"ES"],["barcelona","kounde","Kound\xE9","DEF",23,"FR"],["barcelona","eric-garcia","Eric Garc\xEDa","DEF",24,"ES"],["barcelona","gavi","Gavi","MED",6,"ES"],["barcelona","fermin","Ferm\xEDn","MED",7,"ES"],["barcelona","pedri","Pedri","MED",8,"ES"],["barcelona","rodri","Rodri","MED",16,"ES"],["barcelona","dani-olmo","Dani Olmo","MED",20,"ES"],["barcelona","de-jong","De Jong","MED",21,"NL"],["barcelona","marc-bernal","Marc Bernal","MED",22,"ES"],["barcelona","gabriel-jesus","Gabriel Jesus","DEL",9,"BR"],["barcelona","lamine-yamal","Lamine Yamal","DEL",10,"ES"],["barcelona","raphinha","Raphinha","DEL",11,"BR"],["barcelona","adeyemi","Adeyemi","DEL",14,"DE"],["barcelona","gordon","Gordon","DEL",17,"ENG"],["barcelona","bardghji","Bardghji","DEL",19,"SE"]],c=[["manutd","senne-lammens","Senne Lammens","POR",1,"BE"],["manutd","karl-darlow","Karl Darlow","POR",12,"WAL"],["manutd","tom-heaton","Tom Heaton","POR",22,"ENG"],["manutd","andre-onana","Andre Onana","POR",24,"CM"],["manutd","diogo-dalot","Diogo Dalot","DEF",2,"PT"],["manutd","noussair-mazraoui","Mazraoui","DEF",3,"MA"],["manutd","matthijs-de-ligt","De Ligt","DEF",4,"NL"],["manutd","harry-maguire","Harry Maguire","DEF",5,"ENG"],["manutd","lisandro-martinez","L. Mart\xEDnez","DEF",6,"AR"],["manutd","patrick-chinazaekpere-dorgu","Dorgu","DEF",13,"DK"],["manutd","leny-yoro","Leny Yoro","DEF",15,"FR"],["manutd","luke-shaw","Luke Shaw","DEF",23,"ENG"],["manutd","ayden-heaven","Ayden Heaven","DEF",26,"ENG"],["manutd","harry-amass","Harry Amass","DEF",41,"ENG"],["manutd","mason-mount","Mason Mount","MED",7,"ENG"],["manutd","bruno-fernandes","B. Fernandes","MED",8,"PT"],["manutd","andrey-santos","Andrey Santos","MED",17,"BR"],["manutd","youri-tielemans","Tielemans","MED",18,"BE"],["manutd","carlos-baleba","Carlos Baleba","MED",20,"CM"],["manutd","manuel-ugarte","Manuel Ugarte","MED",25,"UY"],["manutd","kobbie-mainoo","Kobbie Mainoo","MED",37,"ENG"],["manutd","marcus-rashford","Rashford","DEL",9,"ENG"],["manutd","matheus-cunha","Matheus Cunha","DEL",10,"BR"],["manutd","joshua-zirkzee","Joshua Zirkzee","DEL",11,"NL"],["manutd","amad","Amad","DEL",16,"CI"],["manutd","bryan-mbeumo","Bryan Mbeumo","DEL",19,"CM"],["manutd","benjamin-sesko","\u0160e\u0161ko","DEL",30,"SI"],["mancity","gianluigi-donnarumma","Donnarumma","POR",1,"IT"],["mancity","marcus-bettinelli","Bettinelli","POR",13,"ENG"],["mancity","geronimo-rulli","Ger\xF3nimo Rulli","POR",28,"AR"],["mancity","ruben-dias","R\xFAben Dias","DEF",3,"PT"],["mancity","marc-guehi","Gu\xE9hi","DEF",6,"ENG"],["mancity","rayan-ait-nouri","A\xEFt-Nouri","DEF",21,"DZ"],["mancity","vitor-reis","Vitor Reis","DEF",22,"BR"],["mancity","josko-gvardiol","Gvardiol","DEF",24,"HR"],["mancity","matheus-nunes","Matheus Nunes","DEF",27,"PT"],["mancity","abdukodir-khusanov","Khusanov","DEF",45,"UZ"],["mancity","rico-lewis","Rico Lewis","DEF",82,"ENG"],["mancity","elliot-anderson","E. Anderson","MED",5,"ENG"],["mancity","mateo-kovacic","Kova\u010Di\u0107","MED",8,"HR"],["mancity","rayan-cherki","Rayan Cherki","MED",10,"FR"],["mancity","enzo-fernandez","Enzo Fern\xE1ndez","MED",17,"AR"],["mancity","ayyoub-bouaddi","Ayyoub Bouaddi","MED",32,"MA"],["mancity","nico-o-reilly","Nico O'Reilly","MED",33,"ENG"],["mancity","phil-foden","Phil Foden","MED",47,"ENG"],["mancity","iliman-ndiaye","Iliman Ndiaye","DEL",7,"SN"],["mancity","erling-haaland","Erling Haaland","DEL",9,"NO"],["mancity","jeremy-doku","Doku","DEL",11,"BE"],["mancity","allan","Allan","DEL",37,"BR"],["mancity","antoine-semenyo","Semenyo","DEL",42,"GH"],["chelsea","emiliano-martinez","Dibu Mart\xEDnez","POR",1,"AR"],["chelsea","teddy-sharman-lowe","Sharman-Lowe","POR",28,"ENG"],["chelsea","mike-penders","Mike Penders","POR",39,"BE"],["chelsea","gaga-slonina","Gaga Slonina","POR",44,"US"],["chelsea","marco-palestra","Marco Palestra","DEF",2,"IT"],["chelsea","wesley-fofana","Wesley Fofana","DEF",3,"FR"],["chelsea","maxence-lacroix","Lacroix","DEF",5,"FR"],["chelsea","levi-colwill","Levi Colwill","DEF",6,"ENG"],["chelsea","jorrel-hato","Jorrel Hato","DEF",21,"NL"],["chelsea","reece-james","Reece James","DEF",24,"ENG"],["chelsea","malo-gusto","Malo Gusto","DEF",27,"FR"],["chelsea","pep-chavarria","Pep Chavarr\xEDa","DEF",29,"ES"],["chelsea","aaron-anselmino","Anselmino","DEF",30,"AR"],["chelsea","josh-acheampong","Acheampong","DEF",34,"ENG"],["chelsea","valentin-barco","Valentin Barco","MED",4,"AR"],["chelsea","jordan-henderson","Henderson","MED",14,"ENG"],["chelsea","moises-caicedo","Mois\xE9s Caicedo","MED",25,"EC"],["chelsea","romeo-lavia","Romeo Lavia","MED",45,"BE"],["chelsea","pedro-neto","Pedro Neto","DEL",7,"PT"],["chelsea","joao-pedro","Jo\xE3o Pedro","DEL",9,"BR"],["chelsea","jamie-gittens","Jamie Gittens","DEL",11,"ENG"],["chelsea","morgan-rogers","Morgan Rogers","DEL",17,"ENG"],["chelsea","danny-welbeck","Danny Welbeck","DEL",18,"ENG"],["chelsea","emmanuel-emegha","Emegha","DEL",22,"NL"],["chelsea","geovany-quenda","Geovany Quenda","DEL",23,"PT"],["chelsea","estevao-willian","Est\xEAv\xE3o","DEL",41,"BR"],["liverpool","alisson-becker","Alisson","POR",1,"BR"],["liverpool","giorgi-mamardashvili","Mamardashvili","POR",25,"GE"],["liverpool","freddie-woodman","Woodman","POR",28,"ENG"],["liverpool","vitezslav-jaros","Jaro\u0161","POR",56,"CZ"],["liverpool","harvey-davies","Harvey Davies","POR",95,"ENG"],["liverpool","joe-gomez","Joe Gomez","DEF",2,"ENG"],["liverpool","virgil-van-dijk","Van Dijk","DEF",4,"NL"],["liverpool","jeremy-jacquet","Jeremy Jacquet","DEF",5,"FR"],["liverpool","milos-kerkez","Kerkez","DEF",6,"HU"],["liverpool","conor-bradley","Conor Bradley","DEF",12,"NIR"],["liverpool","giovanni-leoni","Giovanni Leoni","DEF",15,"IT"],["liverpool","kostas-tsimikas","Tsimikas","DEF",21,"GR"],["liverpool","jeremie-frimpong","Frimpong","DEF",30,"NL"],["liverpool","ronald-araujo","Ronald Araujo","DEF",33,"UY"],["liverpool","wataru-endo","Wataru Endo","MED",3,"JP"],["liverpool","florian-wirtz","Florian Wirtz","MED",7,"DE"],["liverpool","dominik-szoboszlai","Szoboszlai","MED",8,"HU"],["liverpool","alexis-mac-allister","Mac Allister","MED",10,"AR"],["liverpool","ryan-gravenberch","Gravenberch","MED",38,"NL"],["liverpool","trey-nyoni","Trey Nyoni","MED",42,"ENG"],["liverpool","alexander-isak","Alexander Isak","DEL",9,"SE"],["liverpool","federico-chiesa","Chiesa","DEL",14,"IT"],["liverpool","cody-gakpo","Cody Gakpo","DEL",18,"NL"],["liverpool","hugo-ekitike","Hugo Ekitike","DEL",22,"FR"],["liverpool","victor-munoz","Victor Munoz","DEL",23,"ES"],["liverpool","bradley-barcola","Barcola","DEL",29,"FR"],["liverpool","lewis-koumas","Lewis Koumas","DEL",67,"WAL"],["liverpool","rio-ngumoha","Rio Ngumoha","DEL",73,"ENG"],["tottenham","antonin-kinsky","Antonin Kinsky","POR",31,"CZ"],["tottenham","martin-dubravka","D\xFAbravka","POR",39,"SK"],["tottenham","brandon-austin","Brandon Austin","POR",40,"ENG"],["tottenham","andy-robertson","Robertson","DEF",3,"SCO"],["tottenham","tosin-adarabioyo","Adarabioyo","DEF",4,"ENG"],["tottenham","marcos-senesi","Marcos Senesi","DEF",5,"AR"],["tottenham","jan-paul-van-hecke","Van Hecke","DEF",6,"NL"],["tottenham","destiny-udogie","Destiny Udogie","DEF",13,"IT"],["tottenham","pedro-porro","Pedro Porro","DEF",23,"ES"],["tottenham","ben-davies","Ben Davies","DEF",33,"WAL"],["tottenham","micky-van-de-ven","Van de Ven","DEF",37,"NL"],["tottenham","xavi-simons","Xavi Simons","MED",7,"NL"],["tottenham","conor-gallagher","Gallagher","MED",8,"ENG"],["tottenham","james-maddison","James Maddison","MED",10,"ENG"],["tottenham","archie-gray","Archie Gray","MED",14,"ENG"],["tottenham","lucas-bergvall","Lucas Bergvall","MED",15,"SE"],["tottenham","sandro-tonali","Sandro Tonali","MED",16,"IT"],["tottenham","mateus-fernandes","M. Fernandes","MED",18,"PT"],["tottenham","wilson-odobert","Wilson Odobert","MED",28,"FR"],["tottenham","rodrigo-bentancur","Bentancur","MED",30,"UY"],["tottenham","richarlison","Richarlison","DEL",9,"BR"],["tottenham","mathys-tel","Mathys Tel","DEL",11,"FR"],["tottenham","savio","S\xE1vio","DEL",17,"BR"],["tottenham","dominic-solanke","Solanke","DEL",19,"ENG"],["tottenham","mohammed-kudus","Mohammed Kudus","DEL",20,"GH"],["tottenham","dejan-kulusevski","Kulusevski","DEL",21,"SE"],["tottenham","omar-marmoush","Omar Marmoush","DEL",22,"EG"],["tottenham","mykhailo-mudryk","Mudryk","DEL",27,"UA"],["arsenal","david-raya","David Raya","POR",1,"ES"],["arsenal","kepa-arrizabalaga","Kepa","POR",13,"ES"],["arsenal","illan-meslier","Illan Meslier","POR",30,"FR"],["arsenal","william-saliba","William Saliba","DEF",2,"FR"],["arsenal","cristhian-mosquera","Mosquera","DEF",3,"ES"],["arsenal","ben-white","Ben White","DEF",4,"ENG"],["arsenal","piero-hincapie","Hincapi\xE9","DEF",5,"EC"],["arsenal","gabriel-magalhaes","Gabriel","DEF",6,"BR"],["arsenal","jurrien-timber","Jurrien Timber","DEF",12,"NL"],["arsenal","ezri-konsa","Ezri Konsa","DEF",15,"ENG"],["arsenal","riccardo-calafiori","Calafiori","DEF",33,"IT"],["arsenal","myles-lewis-skelly","Lewis-Skelly","DEF",49,"ENG"],["arsenal","martin-odegaard","\xD8degaard","MED",8,"NO"],["arsenal","eberechi-eze","Eberechi Eze","MED",10,"ENG"],["arsenal","mikel-merino","Mikel Merino","MED",23,"ES"],["arsenal","martin-zubimendi","Zubimendi","MED",36,"ES"],["arsenal","bruno-guimaraes","B. Guimar\xE3es","MED",39,"BR"],["arsenal","declan-rice","Declan Rice","MED",41,"ENG"],["arsenal","bukayo-saka","Bukayo Saka","DEL",7,"ENG"],["arsenal","viktor-gyokeres","Gy\xF6keres","DEL",14,"SE"],["arsenal","christos-tzolis","Tzolis","DEL",17,"GR"],["arsenal","noni-madueke","Noni Madueke","DEL",20,"ENG"],["arsenal","kai-havertz","Kai Havertz","DEL",29,"DE"]],u=[["betis","alvaro-valles","\xC1lvaro Valles","POR",1,"ES"],["betis","diego-conde","Diego Conde","POR",13,"ES"],["betis","hector-bellerin","H. Beller\xEDn","DEF",2,"ES"],["betis","diego-llorente","Diego Llorente","DEF",3,"ES"],["betis","natan","Natan","DEF",4,"BR"],["betis","marc-bartra","Marc Bartra","DEF",5,"ES"],["betis","fran-garcia","Fran Garc\xEDa","DEF",11,"ES"],["betis","angel-ortiz","\xC1ngel Ortiz","DEF",12,"ES"],["betis","valentin-gomez","Valent\xEDn G\xF3mez","DEF",16,"AR"],["betis","junior-firpo","Junior Firpo","DEF",23,"DO"],["betis","f-bernal","F. Bernal","DEF",6,"MX"],["betis","pablo-fornals","Pablo Fornals","MED",8,"ES"],["betis","iker-losada","Iker Losada","MED",14,"ES"],["betis","n-deossa","N. Deossa","MED",18,"CO"],["betis","g-lo-celso","G. Lo Celso","MED",20,"AR"],["betis","marc-roca","Marc Roca","MED",21,"ES"],["betis","isco","Isco","MED",22,"ES"],["betis","dani-ceballos","Dani Ceballos","MED",25,"ES"],["betis","antony","Antony","DEL",7,"BR"],["betis","cucho","Cucho","DEL",9,"CO"],["betis","ez-abde","Ez Abde","DEL",10,"MA"],["betis","r-riquelme","R. Riquelme","DEL",17,"ES"],["betis","troy-parrott","Troy Parrott","DEL",19,"IE"],["betis","aitor-ruibal","Aitor Ruibal","DEF",24,"ES"],["betis","j-morante","J. Morante","MED",27,"ES"],["psg","achraf-hakimi","Achraf Hakimi","DEF",2,"MA"],["psg","lucas-beraldo","Lucas Beraldo","DEF",4,"BR"],["psg","marquinhos","Marquinhos","DEF",5,"BR"],["psg","illia-zabarnyi","Illia Zabarnyi","DEF",6,"UA"],["psg","khvicha-kvaratskhelia","Kvaratskhelia","DEL",7,"GE"],["psg","fabian-ruiz","Fabi\xE1n Ruiz","MED",8,"ES"],["psg","ferran-torres","Ferran Torres","DEL",9,"ES"],["psg","ousmane-dembele","O. Demb\xE9l\xE9","DEL",10,"FR"],["psg","maghnes-akliouche","M. Akliouche","MED",11,"FR"],["psg","lucas-digne","Lucas Digne","DEF",12,"FR"],["psg","desire-doue","D\xE9sir\xE9 Dou\xE9","DEL",14,"FR"],["psg","vitinha","Vitinha","MED",17,"PT"],["psg","lucas-hernandez","L. Hern\xE1ndez","DEF",21,"FR"],["psg","mika-godts","Mika Godts","DEL",22,"BE"],["psg","senny-mayulu","Senny Mayulu","MED",24,"FR"],["psg","nuno-mendes","Nuno Mendes","DEF",25,"PT"],["psg","lucas-chevalier","L. Chevalier","POR",30,"FR"],["psg","warren-zaire-emery","W. Za\xEFre-Emery","MED",33,"FR"],["psg","matvey-safonov","Matvey Safonov","POR",39,"RU"],["psg","willian-pacho","Willian Pacho","DEF",51,"EC"],["psg","joao-neves","Jo\xE3o Neves","MED",87,"PT"],["como","jean-butez","Jean Butez","POR",1,"FR"],["como","mauro-vigorito","Mauro Vigorito","POR",22,"IT"],["como","robert-sanchez","Robert S\xE1nchez","POR",97,"ES"],["como","willy-kambwala","Willy Kambwala","DEF",53,"FR"],["como","trevoh-chalobah","T. Chalobah","DEF",99,"ENG"],["como","yan-couto","Yan Couto","DEF",27,"BR"],["como","jacobo-ramon","Jacobo Ram\xF3n","DEF",4,"ES"],["como","alex-valle","\xC1lex Valle","DEF",3,"ES"],["como","ivan-smolcic","Ivan Smol\u010Di\u0107","DEF",28,"HR"],["como","marc-oliver-kempf","Kempf","DEF",2,"DE"],["como","edoardo-goldaniga","E. Goldaniga","DEF",18,"IT"],["como","alberto-dossena","A. Dossena","DEF",13,"IT"],["como","samuele-ricci","Samuele Ricci","MED",21,"IT"],["como","mattia-liberali","M. Liberali","DEL",30,"IT"],["como","luis-milla","Luis Milla","MED",6,"ES"],["como","martin-baturina","M. Baturina","MED",20,"HR"],["como","lucas-da-cunha","Lucas Da Cunha","MED",7,"FR"],["como","nicolas-paz","Nicol\xE1s Paz","MED",10,"AR"],["como","maxence-caqueret","M. Caqueret","MED",8,"FR"],["como","maximo-perrone","M\xE1ximo Perrone","MED",5,"AR"],["como","adrian-lahdo","Adrian Lahdo","MED",15,"SE"],["como","moise-kean","Moise Kean","DEL",90,"IT"],["como","jayden-addai","Jayden Addai","DEL",42,"NL"],["como","jesus-rodriguez","J. Rodr\xEDguez","DEL",17,"ES"],["como","assane-diao","Assane Diao","DEL",11,"SN"],["como","anastasios-douvikas","Douvikas","DEL",9,"GR"],["inter","josep-martinez","Josep Mart\xEDnez","POR",1,"ES"],["inter","raffaele-di-gennaro","R. Di Gennaro","POR",12,"IT"],["inter","ivan-provedel","Ivan Provedel","POR",49,"IT"],["inter","john-stones","John Stones","DEF",6,"ENG"],["inter","manuel-akanji","Manuel Akanji","DEF",25,"CH"],["inter","benjamin-pavard","B. Pavard","DEF",28,"FR"],["inter","carlos-augusto","Carlos Augusto","DEF",30,"BR"],["inter","yann-bisseck","Yann Bisseck","DEF",31,"DE"],["inter","federico-dimarco","F. Dimarco","DEF",32,"IT"],["inter","alessandro-bastoni","A. Bastoni","DEF",95,"IT"],["inter","djed-spence","Djed Spence","DEF",99,"ENG"],["inter","aleksandar-stankovic","Stankovi\u0107","MED",5,"RS"],["inter","piotr-zielinski","P. Zieli\u0144ski","MED",7,"PL"],["inter","petar-sucic","Petar Su\u010Di\u0107","MED",8,"HR"],["inter","luis-henrique","Luis Henrique","MED",11,"BR"],["inter","andy-diouf","Andy Diouf","MED",17,"FR"],["inter","hakan-calhanoglu","H. \xC7alhano\u011Flu","MED",20,"TR"],["inter","curtis-jones","Curtis Jones","MED",21,"ENG"],["inter","henrikh-mkhitaryan","Mkhitaryan","MED",22,"AM"],["inter","nicolo-barella","Nicol\xF2 Barella","MED",23,"IT"],["inter","marcus-thuram","Marcus Thuram","DEL",9,"FR"],["inter","lautaro-martinez","L. Mart\xEDnez","DEL",10,"AR"],["inter","ange-yoan-bonny","Bonny","DEL",14,"FR"],["inter","pio-esposito","Pio Esposito","DEL",94,"IT"],["roma","santiago-castro","S. Castro","DEL",9,"AR"],["roma","donyell-malen","Donyell Malen","DEL",14,"NL"],["roma","matias-soule","Mat\xEDas Soul\xE9","DEL",18,"AR"],["roma","paulo-dybala","Paulo Dybala","DEL",21,"AR"],["roma","bryan-cristante","B. Cristante","MED",4,"IT"],["roma","lorenzo-pellegrini","L. Pellegrini","MED",7,"IT"],["roma","marten-de-roon","Marten de Roon","MED",15,"NL"],["roma","manu-kone","Manu Kon\xE9","MED",17,"FR"],["roma","niccolo-pisilli","N. Pisilli","MED",61,"IT"],["roma","rodrigo-mora","Rodrigo Mora","MED",86,"PT"],["roma","devyne-rensch","Devyne Rensch","DEF",2,"NL"],["roma","konstantinos-koulierakis","Koulierakis","DEF",3,"GR"],["roma","evan-ndicka","Evan Ndicka","DEF",5,"CI"],["roma","nahuel-molina","Nahuel Molina","DEF",20,"AR"],["roma","mario-hermoso","Mario Hermoso","DEF",22,"ES"],["roma","gianluca-mancini","G. Mancini","DEF",23,"IT"],["roma","leonardo-balerdi","L. Balerdi","DEF",26,"AR"],["roma","wesley","Wesley","DEF",43,"BR"],["roma","daniele-ghilardi","D. Ghilardi","DEF",87,"IT"],["roma","pierluigi-gollini","P. Gollini","POR",95,"IT"],["roma","mile-svilar","Mile Svilar","POR",99,"RS"],["napoli","alex-meret","Alex Meret","POR",1,"IT"],["napoli","nikita-contini","Nikita Contini","POR",14,"UA"],["napoli","vanja-milinkovic-savic","V. Milinkovi\u0107","POR",32,"RS"],["napoli","benoit-badiashile","B. Badiashile","DEF",5,"FR"],["napoli","amir-rrahmani","Amir Rrahmani","DEF",13,"XK"],["napoli","rafa-marin","Rafa Mar\xEDn","DEF",16,"ES"],["napoli","mathias-olivera","M. Olivera","DEF",17,"UY"],["napoli","giovanni-di-lorenzo","G. Di Lorenzo","DEF",22,"IT"],["napoli","sam-beukema","Sam Beukema","DEF",31,"NL"],["napoli","leonardo-spinazzola","L. Spinazzola","DEF",37,"IT"],["napoli","costantino-favasuli","C. Favasuli","MED",2,"IT"],["napoli","billy-gilmour","Billy Gilmour","MED",6,"SCO"],["napoli","scott-mctominay","S. McTominay","MED",8,"SCO"],["napoli","kevin-de-bruyne","K. De Bruyne","MED",11,"BE"],["napoli","stanislav-lobotka","S. Lobotka","MED",68,"SK"],["napoli","frank-anguissa","Frank Anguissa","MED",99,"CM"],["napoli","david-neres","David Neres","DEL",7,"BR"],["napoli","rasmus-hjlund","Rasmus H\xF8jlund","DEL",19,"DK"],["napoli","lorenzo-lucca","Lorenzo Lucca","DEL",20,"IT"],["napoli","matteo-politano","M. Politano","DEL",21,"IT"],["napoli","antonio-vergara","A. Vergara","DEL",26,"IT"],["napoli","alisson-santos","Alisson Santos","DEL",27,"BR"],["napoli","noa-lang","Noa Lang","DEL",70,"NL"],["dortmund","gregor-kobel","Gregor Kobel","POR",1,"CH"],["dortmund","patrick-drewes","Patrick Drewes","POR",30,"DE"],["dortmund","alexander-meyer","A. Meyer","POR",33,"DE"],["dortmund","waldemar-anton","Waldemar Anton","DEF",3,"DE"],["dortmund","nico-schlotterbeck","Schlotterbeck","DEF",4,"DE"],["dortmund","ramy-bensebaini","R. Bensebaini","DEF",5,"DZ"],["dortmund","joane-gadou","Joane Gadou","DEF",22,"FR"],["dortmund","daniel-svensson","D. Svensson","DEF",24,"SE"],["dortmund","julian-ryerson","Julian Ryerson","DEF",26,"NO"],["dortmund","filippo-mane","Filippo Man\xE9","DEF",39,"IT"],["dortmund","jobe-bellingham","J. Bellingham","MED",7,"ENG"],["dortmund","felix-nmecha","Felix Nmecha","MED",8,"DE"],["dortmund","carney-chukwuemeka","Chukwuemeka","MED",17,"ENG"],["dortmund","ethan-nwaneri","Ethan Nwaneri","DEL",18,"ENG"],["dortmund","konstantinos-karetsas","Karetsas","MED",19,"GR"],["dortmund","marcel-sabitzer","M. Sabitzer","MED",20,"AT"],["dortmund","emre-can","Emre Can","DEF",23,"DE"],["dortmund","joey-veerman","Joey Veerman","MED",25,"NL"],["dortmund","justin-lerma","Justin Lerma","MED",28,"EC"],["dortmund","giannis-konstantelias","Konstantelias","MED",45,"GR"],["dortmund","serhou-guirassy","S. Guirassy","DEL",9,"GN"],["dortmund","maximilian-beier","M. Beier","DEL",14,"DE"],["dortmund","fabio-silva","F\xE1bio Silva","DEL",21,"PT"]],d=[["realmadrid","mbappe-mvp","Mbapp\xE9","DEL",10,"FR",{person:"realmadrid-mbappe",sub:"Real Madrid \xB7 MVP del Cl\xE1sico",cinta:"MVP DEL CL\xC1SICO",especial:"clasico",limitada:!0,peso:3}],["bayern","harry-kane-balon","Harry Kane","DEL",9,"ENG",{person:"bayern-harry-kane",sub:"Bayern M\xFAnich \xB7 Bal\xF3n de Oro",cinta:"BAL\xD3N DE ORO 2026",especial:"balon",limitada:!0,peso:3}]],h=[["alnassr","cristiano-balon-all-time","C. Ronaldo","DEL",7,"PT",{person:"alnassr-cristiano-ronaldo",sub:"Al Nassr \xB7 Bal\xF3n de Oro All-Time",cinta:"BOAT",especial:"balon",limitada:!0,peso:3}]],p=[["realmadrid","mbappe-dictador","Mbapp\xE9","DEL",10,"FR",{person:"realmadrid-mbappe",sub:"Real Madrid \xB7 Dictador",cinta:"DICTADOR",especial:"dictador",limitada:!0,peso:3}]],g=[["arsenal","david-raya-fw11","David Raya","POR",1,"ES",{person:"arsenal-david-raya",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["barcelona","cubarsi-fw11","Cubars\xED","DEF",5,"ES",{person:"barcelona-cubarsi",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["psg","achraf-hakimi-fw11","Achraf Hakimi","DEF",2,"MA",{person:"psg-achraf-hakimi",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["psg","nuno-mendes-fw11","Nuno Mendes","DEF",25,"PT",{person:"psg-nuno-mendes",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["realmadrid","bellingham-fw11","Bellingham","MED",5,"ENG",{person:"realmadrid-bellingham",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["barcelona","rodri-fw11","Rodri","MED",16,"ES",{person:"barcelona-rodri",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["psg","vitinha-fw11","Vitinha","MED",17,"PT",{person:"psg-vitinha",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["mancity","erling-haaland-fw11","Erling Haaland","DEL",9,"NO",{person:"mancity-erling-haaland",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["realmadrid","mbappe-fw11","Mbapp\xE9","DEL",10,"FR",{person:"realmadrid-mbappe",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["intermiami","lionel-messi-fw11","Messi","DEL",10,"AR",{person:"intermiami-lionel-messi",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}],["barcelona","lamine-yamal-fw11","Lamine Yamal","DEL",10,"ES",{person:"barcelona-lamine-yamal",sub:"FIFA Pro World 11 \xB7 2026",cinta:"FW11",especial:"fw11",limitada:!0,peso:3}]],M=[["maradona","Maradona","AR",95,"MC"],["pele","Pel\xE9","BR",95,"MC/DC"],["ronaldo-r9","Ronaldo R9","BR",94,"DC"],["zidane","Zidane","FR",94,"MC"],["cruyff","Cruyff","NL",93,"MC/DC"],["figueroa","Figueroa","CL",93,"DFC"],["ronaldinho","Ronaldinho","BR",93,"EI/MC"],["beckenbauer","Beckenbauer","DE",92,"DFC/MC"],["charlton","Charlton","ENG",92,"MC"],["garrincha","Garrincha","BR",92,"ED/MD"],["iniesta","Iniesta","ES",92,"MC/EI"],["maldini","Maldini","IT",92,"DFC/LI"],["puskas","Pusk\xE1s","HU",92,"DC"],["yashin","Yashin","RU",92,"POR"],["baresi","Baresi","IT",91,"DFC"],["buffon","Buffon","IT",91,"POR"],["cafu","Caf\xFA","BR",91,"LD"],["carlos-alberto","Carlos Alberto","BR",91,"LD/DFC"],["eusebio","Eus\xE9bio","PT",91,"DC"],["ibrahimovic","Ibrahimovi\u0107","SE",91,"DC"],["xavi","Xavi","ES",91,"MC"],["casillas","Casillas","ES",90,"POR"],["best","George Best","NIR",90,"ED/MC"],["gullit","Gullit","NL",90,"MC/DC"],["pirlo","Pirlo","IT",90,"MC"],["rivaldo","Rivaldo","BR",90,"EI/MI"],["roberto-carlos","Roberto Carlos","BR",90,"LI"],["cannavaro","Cannavaro","IT",89,"DFC"],["drogba","Drogba","CI",89,"DC"],["etoo","Eto'o","CM",89,"DC"],["figo","Figo","PT",89,"ED/MD"],["kaka","Kak\xE1","BR",89,"MC"],["marcelo","Marcelo","BR",89,"LI"],["puyol","Puyol","ES",89,"DFC/LD"],["beckham","Beckham","ENG",88,"MD/MC"],["ferdinand","Ferdinand","ENG",88,"DFC"],["gerrard","Gerrard","ENG",88,"MC"],["hierro","Hierro","ES",88,"DFC"],["riquelme","Riquelme","AR",88,"MC"],["rooney","Rooney","ENG",88,"DC/MC"],["zamorano","Zamorano","CL",88,"DC"],["lampard","Lampard","ENG",87,"MC"],["ashley-cole","Ashley Cole","ENG",86,"LI"]],f={maradona:["napoli","barcelona","boca"],"ronaldo-r9":["realmadrid","barcelona","inter"],zidane:["realmadrid"],cruyff:["barcelona"],figueroa:["colocolo"],ronaldinho:["barcelona","milan","psg"],beckenbauer:["bayern"],charlton:["manutd"],iniesta:["barcelona"],maldini:["milan"],puskas:["realmadrid"],baresi:["milan"],buffon:["psg"],cafu:["milan","roma"],ibrahimovic:["milan","inter","psg"],xavi:["barcelona"],casillas:["realmadrid"],best:["manutd"],gullit:["milan","chelsea"],pirlo:["milan","inter"],rivaldo:["barcelona","milan"],"roberto-carlos":["realmadrid","inter"],cannavaro:["realmadrid","inter","napoli"],drogba:["chelsea"],etoo:["barcelona","inter","chelsea"],figo:["barcelona","realmadrid","inter"],kaka:["milan","realmadrid"],marcelo:["realmadrid"],puyol:["barcelona"],beckham:["manutd","realmadrid","milan"],ferdinand:["manutd"],gerrard:["liverpool"],hierro:["realmadrid"],riquelme:["boca","barcelona"],rooney:["manutd"],zamorano:["realmadrid","inter","colocolo"],lampard:["chelsea","mancity"],"ashley-cole":["arsenal","chelsea","roma"]},m=[["atletico","jan-oblak","J. Oblak","POR",0,"SI"],["atletico","julian-alvarez","J. \xC1lvarez","DEL",0,"AR"],["atletico","marcos-llorente","M. Llorente","DEF",0,"ES"],["atletico","grimaldo","Grimaldo","DEF",0,"ES"],["atletico","ademola-lookman","A. Lookman","DEL",0,"NG"],["atletico","morten-hjulmand","M. Hjulmand","MED",0,"DK"],["atletico","pablo-barrios","P. Barrios","MED",0,"ES"],["atletico","david-hancko","D. Hancko","DEF",0,"SK"],["atletico","alex-baena","\xC1. Baena","MED",0,"ES"],["atletico","alexander-sorloth","A. S\xF8rloth","DEL",0,"NO"],["atletico","giuliano","Giuliano","MED",0,"AR"],["atletico","juan-musso","J. Musso","POR",0,"AR"],["atletico","cristian-romero","C. Romero","DEF",0,"AR"],["atletico","pubill","Pubill","DEF",0,"ES"],["atletico","koke","Koke","MED",0,"ES"],["atletico","robin-le-normand","R. Le Normand","DEF",0,"ES"],["atletico","jonathan-david","J. David","DEL",0,"CA"],["atletico","johnny-cardoso","J. Cardoso","MED",0,"US"],["atletico","lee-kang-in","Lee Kang-in","DEL",0,"KR"],["atletico","obed-vargas","O. Vargas","MED",0,"MX"],["atletico","rodri-mendoza","R. Mendoza","MED",0,"ES"],["atletico","arnau-ortiz","A. Ortiz","MED",0,"ES"],["atletico","aleksa-puric","A. Puri\u0107","DEF",0,"RS"],["atletico","salvi-esquivel","S. Esquivel","POR",0,"ES"],["atletico","miguel-cubo","M. Cubo","DEL",0,"ES"],["atletico","dani-martinez","D. Mart\xEDnez","DEF",0,"ES"]],y=[["milan","mike-maignan","M. Maignan","POR",0,"FR"],["milan","adrien-rabiot","A. Rabiot","MED",0,"FR"],["milan","luka-modric","L. Modri\u0107","MED",0,"HR"],["milan","christian-pulisic","C. Pulisic","DEL",0,"US"],["milan","mario-gila","M. Gila","DEF",0,"ES"],["milan","fikayo-tomori","F. Tomori","DEF",0,"ENG"],["milan","alexis-saelemaekers","A. Saelemaekers","DEF",0,"BE"],["milan","goncalo-ramos","G. Ramos","DEL",0,"PT"],["milan","matteo-gabbia","M. Gabbia","DEF",0,"IT"],["milan","ruben-loftus-cheek","R. Loftus-Cheek","MED",0,"ENG"],["milan","diego-moreira","D. Moreira","DEL",0,"BE"],["milan","samuel-chukwueze","S. Chukwueze","DEL",0,"NG"],["milan","strahinja-pavlovic","S. Pavlovi\u0107","DEF",0,"RS"],["milan","pervis-estupinan","P. Estupi\xF1\xE1n","DEF",0,"EC"],["milan","ardon-jashari","A. Jashari","MED",0,"CH"],["milan","pietro-terracciano","P. Terracciano","POR",0,"IT"],["milan","omari-hutchinson","O. Hutchinson","DEL",0,"ENG"],["milan","koni-de-winter","K. De Winter","DEF",0,"BE"],["milan","davide-bartesaghi","D. Bartesaghi","DEF",0,"IT"],["milan","yunus-musah","Y. Musah","MED",0,"US"],["milan","filippo-terracciano","F. Terracciano","DEF",0,"IT"],["milan","warren-bondo","W. Bondo","MED",0,"FR"],["milan","sankhoun-diawara","S. Diawara","DEF",0,"FR"],["milan","alphadjo-cisse","A. Ciss\xE8","MED",0,"IT"],["milan","francesco-camarda","F. Camarda","DEL",0,"IT"],["milan","christian-comotto","C. Comotto","MED",0,"IT"],["milan","lorenzo-torriani","L. Torriani","POR",0,"IT"]],S=[["bayern","manuel-neuer","M. Neuer","POR",1,"DE"],["bayern","sven-ulreich","S. Ulreich","POR",26,"DE"],["bayern","jonas-urbig","J. Urbig","POR",40,"DE"],["bayern","dayot-upamecano","Upamecano","DEF",2,"FR"],["bayern","minjae-kim","Kim Min-jae","DEF",3,"KR"],["bayern","jonathan-tah","J. Tah","DEF",4,"DE"],["bayern","alphonso-davies","A. Davies","DEF",19,"CA"],["bayern","hiroki-ito","H. Ito","DEF",21,"JP"],["bayern","sacha-boey","S. Boey","DEF",23,"FR"],["bayern","josip-stanisic","J. Stani\u0161i\u0107","DEF",44,"HR"],["bayern","joshua-kimmich","J. Kimmich","MED",6,"DE"],["bayern","tom-bischof","T. Bischof","MED",8,"DE"],["bayern","jamal-musiala","J. Musiala","MED",10,"DE"],["bayern","konrad-laimer","K. Laimer","MED",27,"AT"],["bayern","lennart-karl","L. Karl","MED",42,"DE"],["bayern","aleksandar-pavlovic","A. Pavlovi\u0107","MED",45,"DE"],["bayern","serge-gnabry","S. Gnabry","DEL",7,"DE"],["bayern","harry-kane","Harry Kane","DEL",9,"ENG"],["bayern","luis-diaz","Luis D\xEDaz","DEL",14,"CO"],["bayern","michael-olise","M. Olise","DEL",17,"FR"]],v=[["colocolo","claudio-aquino","C. Aquino","MED",0,"AR"],["colocolo","fernando-de-paul","De Paul","POR",0,"CL"],["colocolo","arturo-vidal","Arturo Vidal","MED",0,"CL"],["colocolo","marcos-bolados","M. Bolados","DEL",0,"CL"],["colocolo","jonathan-villagra","J. Villagra","DEF",0,"CL"],["colocolo","felipe-mendez","F. M\xE9ndez","MED",0,"CL"],["colocolo","erick-wiemberg","E. Wiemberg","DEF",0,"CL"],["colocolo","javier-correa","J. Correa","DEL",0,"AR"],["colocolo","eduardo-villanueva","E. Villanueva","POR",0,"CL"],["colocolo","tomas-alarcon","T. Alarc\xF3n","MED",0,"CL"],["colocolo","leandro-hernandez","L. Hern\xE1ndez","DEL",0,"CL"],["colocolo","matias-fernandez","M. Fern\xE1ndez","DEF",0,"CL"],["colocolo","javier-mendez","J. M\xE9ndez","DEF",0,"UY"],["colocolo","lautaro-pastran","L. Pastr\xE1n","DEL",0,"AR"],["colocolo","joaquin-sosa","J. Sosa","DEF",0,"UY"],["colocolo","ivan-roman","I. Rom\xE1n","DEF",0,"CL"],["colocolo","maximiliano-romero","M. Romero","DEL",0,"AR"],["colocolo","alvaro-madrid","\xC1. Madrid","MED",0,"CL"],["colocolo","jeyson-rojas","J. Rojas","DEF",0,"CL"],["ucatolica","clemente-montes","C. Montes","MED",0,"CL"],["ucatolica","cristian-cuevas","C. Cuevas","MED",0,"CL"],["ucatolica","justo-giani","J. Giani","MED",0,"AR"],["ucatolica","juan-ignacio-diaz","J. I. D\xEDaz","DEF",0,"AR"],["ucatolica","vicente-bernedo","V. Bernedo","POR",0,"CL"],["ucatolica","fernando-zampedri","F. Zampedri","DEL",0,"CL"],["ucatolica","daniel-gonzalez","D. Gonz\xE1lez","DEF",0,"CL"],["ucatolica","agustin-garcia-basso","Garc\xEDa Basso","DEF",0,"AR"],["ucatolica","fernando-zuqui","F. Zuqui","MED",0,"AR"],["ucatolica","alfred-canales","A. Canales","MED",0,"CL"],["ucatolica","jhojan-valencia","J. Valencia","MED",0,"CO"],["ucatolica","jimmy-martinez","J. Mart\xEDnez","MED",0,"CL"],["ucatolica","matias-palavecino","M. Palavecino","MED",0,"AR"],["ucatolica","diego-valencia","D. Valencia","DEL",0,"CL"],["ucatolica","diego-corral","D. Corral","MED",0,"CL"],["ucatolica","eugenio-mena","Eugenio Mena","DEF",0,"CL"],["ucatolica","gary-medel","Gary Medel","MED",0,"CL"],["ucatolica","sebastian-arancibia","S. Arancibia","DEF",0,"CL"],["ucatolica","bernardo-cerezo","B. Cerezo","DEF",0,"CL"],["ucatolica","branco-ampuero","B. Ampuero","DEF",0,"CL"],["ucatolica","juan-francisco-rossel","J. F. Rossel","MED",0,"CL"],["ucatolica","agustin-farias","A. Far\xEDas","MED",0,"AR"],["ucatolica","tomas-asta-buruaga","Asta-Buruaga","DEF",0,"CL"],["ucatolica","dario-melo","D. Melo","POR",0,"CL"],["ucatolica","martin-gomez","M. G\xF3mez","MED",0,"AR"],["ucatolica","francisco-valdes","F. Vald\xE9s","POR",0,"CL"],["ucatolica","matias-ignacio-perez","Ignacio P\xE9rez","DEF",0,"CL"],["udechile","gabriel-castellon","G. Castell\xF3n","POR",0,"CL"],["udechile","javier-altamirano","J. Altamirano","MED",0,"CL"],["udechile","charles-aranguiz","Ar\xE1nguiz","MED",0,"CL"],["udechile","cristopher-toselli","C. Toselli","POR",0,"CL"],["udechile","fabian-hormazabal","F. Hormaz\xE1bal","DEF",0,"CL"],["udechile","israel-poblete","I. Poblete","MED",0,"CL"],["udechile","octavio-rivero","O. Rivero","DEL",0,"UY"],["udechile","nicolas-fernandez","N. Fern\xE1ndez","DEF",0,"CL"],["udechile","matias-zaldivia","M. Zaldivia","DEF",0,"CL"],["udechile","nicolas-ramirez","N. Ram\xEDrez","DEF",0,"CL"],["udechile","marcelo-diaz","Marcelo D\xEDaz","MED",0,"CL"],["udechile","marcelo-morales","M. Morales","DEF",0,"CL"],["udechile","tobias-reinhart","T. Reinhart","MED",0,"AR"],["udechile","bianneider-tamayo","B. Tamayo","DEF",0,"VE"],["udechile","juan-martin-lucero","J. M. Lucero","DEL",0,"AR"]],A=[["river","mauro-arambarri","M. Arambarri","MED",0,"UY"],["river","angel-correa","\xC1ngel Correa","MED",0,"AR"],["river","anibal-moreno","A. Moreno","MED",0,"AR"],["river","thiago-almada","Almada","MED",0,"AR"],["river","nicolas-otamendi","Otamendi","DEF",0,"AR"],["river","gonzalo-montiel","Montiel","DEF",0,"AR"],["river","sebastian-driussi","S. Driussi","DEL",0,"AR"],["river","tomas-galvan","T. Galv\xE1n","MED",0,"AR"],["river","marcos-acuna","Marcos Acu\xF1a","DEF",0,"AR"],["river","lucas-martinez-quarta","M. Quarta","DEF",0,"AR"],["river","rafael-santos-borre","Santos Borr\xE9","DEL",0,"CO"],["river","lautaro-rivero","L. Rivero","DEF",0,"AR"],["river","lucas-beltran","L. Beltr\xE1n","DEL",0,"AR"],["river","fausto-vera","F. Vera","MED",0,"AR"],["river","fabricio-bustos","F. Bustos","DEF",0,"AR"],["river","kendry-paez","K. P\xE1ez","MED",0,"EC"],["river","juan-portillo","J. Portillo","DEF",0,"AR"],["river","santiago-beltran","S. Beltr\xE1n","POR",0,"AR"],["river","francisco-ortega","F. Ortega","DEF",0,"AR"],["river","giovanni-gonzalez","G. Gonz\xE1lez","DEF",0,"UY"],["river","ezequiel-centurion","E. Centuri\xF3n","POR",0,"AR"],["river","lucas-silva","L. Silva","MED",0,"AR"],["river","tobias-andrada","T. Andrada","MED",0,"AR"],["river","tobias-ramirez","T. Ram\xEDrez","DEF",0,"AR"],["boca","leandro-paredes","Paredes","MED",0,"AR"],["boca","sebastian-villa","S. Villa","DEL",0,"CO"],["boca","santiago-ascacibar","S. Ascac\xEDbar","MED",0,"AR"],["boca","alvaro-montero","\xC1. Montero","POR",0,"CO"],["boca","lautaro-di-lollo","Di Lollo","DEF",0,"AR"],["boca","lautaro-blanco","L. Blanco","DEF",0,"AR"],["boca","leandro-lozano","L. Lozano","DEF",0,"UY"],["boca","miguel-angel-merentiel","Merentiel","DEL",0,"UY"],["boca","agustin-marchesin","A. Marches\xEDn","POR",0,"AR"],["boca","adam-bareiro","A. Bareiro","DEL",0,"PY"],["boca","malcom-braida","M. Braida","MED",0,"AR"],["boca","carlos-palacios","C. Palacios","MED",0,"CL"],["boca","ayrton-costa","A. Costa","DEF",0,"AR"],["boca","rodrigo-battaglia","R. Battaglia","MED",0,"AR"],["boca","enner-valencia","Enner Valencia","DEL",0,"EC"],["boca","milton-delgado","M. Delgado","MED",0,"AR"],["boca","alan-velasco","A. Velasco","MED",0,"AR"],["boca","kevin-zenon","K. Zen\xF3n","MED",0,"AR"],["boca","tomas-belmonte","T. Belmonte","MED",0,"AR"],["boca","nicolas-figal","N. Figal","DEF",0,"AR"],["boca","angel-romero","\xC1. Romero","DEL",0,"PY"],["boca","marco-pellegrino","M. Pellegrino","DEF",0,"AR"],["boca","milton-gimenez","M. Gim\xE9nez","DEL",0,"AR"],["boca","leandro-brey","L. Brey","POR",0,"AR"],["estudiantes","fernando-muslera","Muslera","POR",0,"UY"],["estudiantes","tiago-palacios","T. Palacios","MED",0,"UY"],["estudiantes","guido-carrillo","G. Carrillo","DEL",0,"AR"],["estudiantes","gabriel-neves","G. Neves","MED",0,"UY"],["estudiantes","leandro-gonzalez-pirez","Gonz\xE1lez Pirez","DEF",0,"AR"],["estudiantes","edwuin-cetre","E. Cetr\xE9","MED",0,"CO"],["estudiantes","ezequiel-piovi","E. Piovi","MED",0,"AR"],["estudiantes","eros-mancuso","E. Mancuso","DEF",0,"AR"],["estudiantes","santiago-nunez","S. N\xFA\xF1ez","DEF",0,"AR"],["estudiantes","gaston-benedetti","G. Benedetti","DEF",0,"AR"],["estudiantes","alexis-castro","A. Castro","MED",0,"AR"],["estudiantes","brian-aguirre","B. Aguirre","DEL",0,"AR"],["estudiantes","jose-sosa","Jos\xE9 Sosa","MED",0,"AR"],["estudiantes","joaquin-tobio-burgos","Tobio Burgos","MED",0,"AR"],["estudiantes","joaquin-correa","J. Correa","DEL",0,"AR"],["estudiantes","eric-meza","E. Meza","DEF",0,"AR"],["estudiantes","santiago-arzamendia","S. Arzamendia","DEF",0,"PY"],["estudiantes","tomas-palacios","T. Palacios","DEF",0,"AR"],["estudiantes","jalil-elias","J. El\xEDas","MED",0,"SY"],["estudiantes","fabricio-iacovich","F. Iacovich","POR",0,"AR"],["estudiantes","fabricio-perez","F. P\xE9rez","MED",0,"AR"],["estudiantes","baltasar-rodriguez","B. Rodr\xEDguez","MED",0,"AR"],["estudiantes","lucas-alario","L. Alario","DEL",0,"AR"],["estudiantes","ramiro-funes-mori","Funes Mori","DEF",0,"AR"]],b=[["intermiami","lionel-messi","Messi","MED",0,"AR"],["intermiami","rodrigo-de-paul","De Paul","MED",0,"AR"],["intermiami","casemiro","Casemiro","MED",0,"BR"],["intermiami","luis-suarez","Luis Su\xE1rez","DEL",0,"UY"],["intermiami","german-berterame","G. Berterame","DEL",0,"MX"],["intermiami","dayne-st-clair","St. Clair","POR",0,"CA"],["intermiami","reguilon","Reguil\xF3n","DEF",0,"ES"],["intermiami","tadeo-allende","T. Allende","MED",0,"AR"],["intermiami","facundo-mura","F. Mura","DEF",0,"AR"],["intermiami","telasco-segovia","T. Segovia","MED",0,"VE"],["intermiami","yannick-bright","Y. Bright","MED",0,"IT"],["intermiami","matias-galarza","M. Galarza","MED",0,"PY"],["intermiami","micael","Micael","DEF",0,"BR"],["intermiami","david-ayala","D. Ayala","MED",0,"AR"],["intermiami","maximiliano-falcon","M. Falc\xF3n","DEF",0,"UY"],["intermiami","gonzalo-lujan","G. Luj\xE1n","DEF",0,"AR"],["intermiami","ian-fray","I. Fray","DEF",0,"JM"],["intermiami","mateo-silvetti","M. Silvetti","MED",0,"AR"],["intermiami","luis-barraza","L. Barraza","POR",0,"US"],["intermiami","rocco-rios-novo","R\xEDos Novo","POR",0,"AR"],["intermiami","daniel-pinter","D. Pint\xE9r","DEL",0,"US"],["intermiami","santiago-morales","S. Morales","MED",0,"US"],["intermiami","fricio-caicedo","F. Caicedo","DEF",0,"EC"],["intermiami","israel-boatwright","I. Boatwright","DEF",0,"DO"],["montreal","alexis-sanchez","Alexis S\xE1nchez","DEL",0,"CL"],["montreal","prince-owusu","P. Owusu","DEL",0,"GH"],["montreal","matty-longstaff","M. Longstaff","MED",0,"ENG"],["montreal","wikelman-carmona","W. Carmona","MED",0,"VE"],["montreal","brayan-ceballos","B. Ceballos","DEF",0,"CO"],["montreal","brayan-vera","B. Vera","DEF",0,"CO"],["montreal","dani-pereira","D. Pereira","MED",0,"VE"],["montreal","victor-loturi","V. Loturi","MED",0,"CA"],["montreal","dante-sealy","D. Sealy","MED",0,"TT"],["montreal","luca-petrasso","L. Petrasso","DEF",0,"CA"],["montreal","samuel-piette","S. Piette","MED",0,"CA"],["montreal","frankie-amaya","F. Amaya","MED",0,"US"],["montreal","jalen-neal","J. Neal","DEF",0,"US"],["montreal","hennadii-synchuk","H. Synchuk","MED",0,"UA"],["montreal","efrain-morales","E. Morales","DEF",0,"BO"],["montreal","dawid-bugaj","D. Bugaj","DEF",0,"PL"],["montreal","daniel-rios","D. R\xEDos","DEL",0,"MX"],["montreal","sebastian-breza","S. Breza","POR",0,"CA"],["montreal","olger-escobar","O. Escobar","MED",0,"GT"],["montreal","brandan-craig","B. Craig","DEF",0,"US"],["montreal","fabian-herbers","F. Herbers","MED",0,"DE"],["montreal","aleksandr-guboglo","A. Guboglo","DEF",0,"CA"],["montreal","bode-hidalgo","B. Hidalgo","DEF",0,"US"],["montreal","ivan-losenko","I. Losenko","MED",0,"UA"],["lafc","son-heung-min","Son Heung-min","DEL",0,"KR"],["lafc","denis-bouanga","D. Bouanga","DEL",0,"GA"],["lafc","hugo-lloris","Lloris","POR",0,"FR"],["lafc","mark-delgado","M. Delgado","MED",0,"US"],["lafc","armindo-sieb","A. Sieb","DEL",0,"DE"],["lafc","leo-walta","L. Walta","MED",0,"FI"],["lafc","ryan-hollingshead","Hollingshead","DEF",0,"US"],["lafc","timothy-tillman","T. Tillman","MED",0,"US"],["lafc","ryan-porteous","R. Porteous","DEF",0,"SCO"],["lafc","aaron-long","A. Long","DEF",0,"US"],["lafc","sergi-palencia","S. Palencia","DEF",0,"ES"],["lafc","eddie-segura","E. Segura","DEF",0,"CO"],["lafc","nkosi-tafari","N. Tafari","DEF",0,"US"],["lafc","mathieu-choiniere","M. Choini\xE8re","MED",0,"CA"],["lafc","yevgen-cheberko","Y. Cheberko","DEF",0,"UA"],["lafc","tyler-boyd","T. Boyd","MED",0,"US"],["lafc","jeremy-ebobisse","J. Ebobisse","DEL",0,"US"],["lafc","jacob-shaffelburg","J. Shaffelburg","MED",0,"CA"],["lafc","igor-jesus","I. Jesus","MED",0,"BR"],["lafc","ryan-raposo","R. Raposo","MED",0,"CA"],["lafc","thomas-hasal","T. Hasal","POR",0,"CA"],["lafc","kenny-nielsen","K. Nielsen","DEF",0,"US"],["lafc","cabral-carter","C. Carter","POR",0,"US"],["lafc","jude-terry","J. Terry","MED",0,"US"]],T=[["alnassr","cristiano-ronaldo","C. Ronaldo","DEL",0,"PT"],["alnassr","joao-felix","Jo\xE3o F\xE9lix","MED",0,"PT"],["alnassr","kingsley-coman","K. Coman","MED",0,"FR"],["alnassr","inigo-martinez","I. Mart\xEDnez","DEF",0,"ES"],["alnassr","sadio-mane","Sadio Man\xE9","MED",0,"SN"],["alnassr","mohamed-simakan","M. Simakan","DEF",0,"FR"],["alnassr","bento","Bento","POR",0,"BR"],["alnassr","samu-costa","S. Costa","MED",0,"PT"],["alnassr","angelo","\xC2ngelo","MED",0,"BR"],["alnassr","abdulelah-al-amri","Al Amri","DEF",0,"SA"],["alnassr","sultan-al-ghannam","Al Ghannam","DEF",0,"SA"],["alnassr","nawaf-boushal","N. Boushal","DEF",0,"SA"],["alnassr","nawaf-al-aqidi","Al Aqidi","POR",0,"SA"],["alnassr","ayman-yahya","A. Yahya","DEF",0,"SA"],["alnassr","abdullah-al-khaibari","Al Khaibari","MED",0,"SA"],["alnassr","abdullah-al-hamdan","Al Hamdan","DEL",0,"SA"],["alnassr","ali-al-hassan","Al Hassan","MED",0,"SA"],["alnassr","nader-al-sharari","Al Sharari","DEF",0,"SA"],["alnassr","saad-al-nasser","Al Nasser","DEF",0,"SA"],["alnassr","salem-al-najdi","Al Najdi","DEF",0,"SA"],["alnassr","raghid-al-najjar","Al Najjar","POR",0,"SA"],["alnassr","sami-al-najai","Al Najai","MED",0,"SA"],["alnassr","haydeer-abdulkareem","H. Abdulkareem","MED",0,"IQ"],["alnassr","abdulmalik-al-jaber","Al Jaber","MED",0,"SA"],["alhilal","ruben-neves","R. Neves","MED",0,"PT"],["alhilal","sergej-milinkovic-savic","Milinkovi\u0107","MED",0,"RS"],["alhilal","ollie-watkins","O. Watkins","DEL",0,"ENG"],["alhilal","theo-hernandez","T. Hern\xE1ndez","DEF",0,"FR"],["alhilal","yassine-bounou","Bounou","POR",0,"MA"],["alhilal","kalidou-koulibaly","Koulibaly","DEF",0,"SN"],["alhilal","salem-al-dawsari","Al Dawsari","MED",0,"SA"],["alhilal","gabriel-martinelli","G. Martinelli","DEL",0,"BR"],["alhilal","crysencio-summerville","C. Summerville","MED",0,"NL"],["alhilal","hassan-tombakti","H. Tombakti","DEF",0,"SA"],["alhilal","mohammed-kanno","M. Kanno","MED",0,"SA"],["alhilal","mohamed-kader-meite","Kader Me\xEFt\xE9","DEL",0,"CI"],["alhilal","sultan-mandash","S. Mandash","MED",0,"SA"],["alhilal","ali-lajami","A. Lajami","DEF",0,"SA"],["alhilal","nasser-al-dawsari","Al Dawsari","MED",0,"SA"],["alhilal","mohammed-al-owais","Al Owais","POR",0,"SA"],["alhilal","muteb-al-harbi","Al Harbi","DEF",0,"SA"],["alhilal","hamad-al-yami","Al Yami","DEF",0,"SA"],["alhilal","saimon-bouabre","S. Bouabr\xE9","MED",0,"FR"],["alhilal","yusuf-akcicek","Y. Ak\xE7i\xE7ek","DEF",0,"TR"],["alhilal","mohammed-mahzari","M. Mahzari","DEF",0,"SA"],["alhilal","murad-hawsawi","M. Hawsawi","MED",0,"SA"],["alhilal","nawaf-al-habashi","Al Habashi","MED",0,"SA"],["alhilal","mohammed-al-rubaie","Al Rubaie","POR",0,"SA"],["alittihad","danilo-pereira","D. Pereira","DEF",0,"PT"],["alittihad","youssef-en-nesyri","Y. En-Nesyri","DEL",0,"MA"],["alittihad","richard-rios","R. R\xEDos","MED",0,"CO"],["alittihad","steven-bergwijn","S. Bergwijn","MED",0,"NL"],["alittihad","houssem-aouar","H. Aouar","MED",0,"DZ"],["alittihad","predrag-rajkovic","P. Rajkovi\u0107","POR",0,"RS"],["alittihad","roger-fernandes","R. Fernandes","MED",0,"PT"],["alittihad","dion-lopy","D. Lopy","MED",0,"SN"],["alittihad","muhannad-al-shanqeeti","Al Shanqeeti","DEF",0,"SA"],["alittihad","george-ilenikhena","G. Ilenikhena","DEL",0,"NG"],["alittihad","mahamadou-doumbia","M. Doumbia","MED",0,"ML"],["alittihad","hassan-kadish","H. Kadish","DEF",0,"SA"],["alittihad","marwan-al-sahafi","Al Sahafi","DEL",0,"SA"],["alittihad","jan-carlo-simic","J. Simi\u0107","DEF",0,"RS"],["alittihad","mukhtar-ali","M. Ali","MED",0,"SA"],["alittihad","ahmed-sharahili","A. Sharahili","DEF",0,"SA"],["alittihad","saleh-al-shehri","Al Shehri","DEL",0,"SA"],["alittihad","ahmed-al-ghamdi","Al Ghamdi","MED",0,"SA"],["alittihad","bryant-ortega","B. Ortega","MED",0,"VE"],["alittihad","fawaz-al-sagour","Al Sagour","DEF",0,"SA"],["alittihad","faris-abdi","F. Abdi","DEF",0,"SA"],["alittihad","saad-al-mousa","Al Mousa","DEF",0,"SA"],["alittihad","hamed-al-ghamdi","Al Ghamdi","MED",0,"SA"],["alittihad","stephane-keller","S. Keller","DEF",0,"CM"]],x={realmadrid:"Real Madrid",barcelona:"FC Barcelona",manutd:"Manchester United",mancity:"Manchester City",chelsea:"Chelsea",liverpool:"Liverpool",tottenham:"Tottenham",arsenal:"Arsenal",bayern:"Bayern M\xFAnich",betis:"Real Betis",psg:"Paris Saint-Germain",como:"Como",inter:"Inter",roma:"Roma",napoli:"Napoli",dortmund:"Borussia Dortmund",colocolo:"Colo-Colo",ucatolica:"Universidad Cat\xF3lica",udechile:"Universidad de Chile",river:"River Plate",boca:"Boca Juniors",estudiantes:"Estudiantes de La Plata",intermiami:"Inter Miami",montreal:"CF Montr\xE9al",lafc:"LAFC",alnassr:"Al Nassr",alhilal:"Al Hilal",alittihad:"Al Ittihad",atletico:"Atl\xE9tico de Madrid",milan:"AC Milan"},E={realmadrid:{"mbappe-fw11":97,"bellingham-fw11":96,courtois:89,lunin:81,asencio:77,militao:84,huijsen:82,trent:86,konate:86,cucurella:84,carreras:80,rudiger:86,mendy:81,dumfries:84,bellingham:90,camavinga:83,valverde:89,tchouameni:84,"arda-guler":81,bernardo:84,"vini-jr":89,endrick:77,mbappe:91,"mbappe-mvp":92,"mbappe-dictador":91,rodrygo:85,espi:68,brahim:82,"yan-diomande":66},barcelona:{"lamine-yamal-fw11":93,"rodri-fw11":96,"cubarsi-fw11":93,"joan-garcia":83,szczesny:84,livakovic:80,cancelo:84,balde:83,cubarsi:82,christensen:80,"gerard-martin":74,kounde:87,"eric-garcia":79,gavi:83,fermin:80,pedri:89,rodri:90,"dani-olmo":85,"de-jong":87,"marc-bernal":73,"gabriel-jesus":80,"lamine-yamal":89,raphinha:89,adeyemi:81,gordon:83,bardghji:69},manutd:{"senne-lammens":78,"karl-darlow":72,"tom-heaton":67,"andre-onana":80,"diogo-dalot":79,"noussair-mazraoui":80,"matthijs-de-ligt":82,"harry-maguire":80,"lisandro-martinez":81,"patrick-chinazaekpere-dorgu":74,"leny-yoro":78,"luke-shaw":79,"ayden-heaven":69,"harry-amass":68,"mason-mount":77,"bruno-fernandes":87,"andrey-santos":80,"youri-tielemans":85,"carlos-baleba":81,"manuel-ugarte":79,"kobbie-mainoo":77,"marcus-rashford":80,"matheus-cunha":83,"joshua-zirkzee":77,amad:79,"bryan-mbeumo":85,"benjamin-sesko":80},mancity:{"erling-haaland-fw11":95,"gianluigi-donnarumma":89,"marcus-bettinelli":70,"geronimo-rulli":82,"ruben-dias":86,"marc-guehi":82,"rayan-ait-nouri":81,"vitor-reis":70,"josko-gvardiol":84,"matheus-nunes":79,"abdukodir-khusanov":77,"rico-lewis":77,"elliot-anderson":80,"mateo-kovacic":83,"rayan-cherki":81,"enzo-fernandez":84,"ayyoub-bouaddi":75,"nico-o-reilly":73,"phil-foden":85,"iliman-ndiaye":79,"erling-haaland":90,"jeremy-doku":80,allan:61,"antoine-semenyo":80},chelsea:{"emiliano-martinez":85,"teddy-sharman-lowe":62,"mike-penders":73,"gaga-slonina":68,"marco-palestra":61,"wesley-fofana":79,"maxence-lacroix":79,"levi-colwill":80,"jorrel-hato":78,"reece-james":81,"malo-gusto":79,"pep-chavarria":77,"aaron-anselmino":70,"josh-acheampong":70,"valentin-barco":75,"jordan-henderson":79,"moises-caicedo":87,"romeo-lavia":78,"pedro-neto":80,"joao-pedro":79,"jamie-gittens":78,"morgan-rogers":82,"danny-welbeck":78,"emmanuel-emegha":78,"geovany-quenda":76,"estevao-willian":78},liverpool:{"alisson-becker":89,"giorgi-mamardashvili":84,"freddie-woodman":71,"vitezslav-jaros":70,"harvey-davies":61,"joe-gomez":79,"virgil-van-dijk":90,"jeremy-jacquet":75,"milos-kerkez":82,"conor-bradley":78,"giovanni-leoni":69,"kostas-tsimikas":77,"jeremie-frimpong":83,"ronald-araujo":83,"wataru-endo":79,"florian-wirtz":89,"dominik-szoboszlai":83,"alexis-mac-allister":87,"ryan-gravenberch":85,"trey-nyoni":64,"alexander-isak":88,"federico-chiesa":81,"cody-gakpo":84,"hugo-ekitike":83,"victor-munoz":65,"bradley-barcola":84,"lewis-koumas":69,"rio-ngumoha":68},tottenham:{"antonin-kinsky":75,"martin-dubravka":77,"brandon-austin":67,"andy-robertson":82,"tosin-adarabioyo":78,"marcos-senesi":78,"jan-paul-van-hecke":80,"destiny-udogie":80,"pedro-porro":82,"ben-davies":75,"micky-van-de-ven":82,"xavi-simons":84,"conor-gallagher":81,"james-maddison":84,"archie-gray":75,"lucas-bergvall":77,"sandro-tonali":86,"mateus-fernandes":76,"wilson-odobert":75,"rodrigo-bentancur":80,richarlison:78,"mathys-tel":77,savio:82,"dominic-solanke":80,"mohammed-kudus":80,"dejan-kulusevski":83,"omar-marmoush":84,"mykhailo-mudryk":76},arsenal:{"david-raya-fw11":93,"david-raya":87,"kepa-arrizabalaga":79,"illan-meslier":72,"william-saliba":87,"cristhian-mosquera":77,"ben-white":83,"piero-hincapie":83,"gabriel-magalhaes":88,"jurrien-timber":82,"ezri-konsa":82,"riccardo-calafiori":78,"myles-lewis-skelly":78,"martin-odegaard":87,"eberechi-eze":83,"mikel-merino":83,"martin-zubimendi":83,"bruno-guimaraes":86,"declan-rice":87,"bukayo-saka":88,"viktor-gyokeres":87,"christos-tzolis":80,"noni-madueke":80,"kai-havertz":82},betis:{"alvaro-valles":79,"diego-conde":77,"hector-bellerin":74,"diego-llorente":80,natan:78,"marc-bartra":79,"fran-garcia":79,"angel-ortiz":68,"valentin-gomez":76,"junior-firpo":75,"f-bernal":74,"pablo-fornals":79,"iker-losada":72,"n-deossa":75,"g-lo-celso":82,"marc-roca":78,isco:84,"dani-ceballos":81,antony:81,cucho:78,"ez-abde":77,"r-riquelme":77,"troy-parrott":74,"aitor-ruibal":77,"j-morante":68},psg:{"vitinha-fw11":94,"nuno-mendes-fw11":94,"achraf-hakimi-fw11":94,"achraf-hakimi":89,"lucas-beraldo":78,marquinhos:87,"illia-zabarnyi":79,"khvicha-kvaratskhelia":87,"fabian-ruiz":85,"ferran-torres":83,"ousmane-dembele":90,"maghnes-akliouche":80,"lucas-digne":80,"desire-doue":85,vitinha:89,"lucas-hernandez":81,"mika-godts":74,"senny-mayulu":75,"nuno-mendes":86,"lucas-chevalier":83,"warren-zaire-emery":80,"matvey-safonov":78,"willian-pacho":86,"joao-neves":85},como:{"jean-butez":76,"mauro-vigorito":64,"robert-sanchez":78,"willy-kambwala":72,"trevoh-chalobah":79,"yan-couto":77,"jacobo-ramon":64,"alex-valle":72,"ivan-smolcic":72,"marc-oliver-kempf":73,"edoardo-goldaniga":72,"alberto-dossena":73,"samuele-ricci":78,"mattia-liberali":65,"luis-milla":79,"martin-baturina":78,"lucas-da-cunha":74,"nicolas-paz":79,"maxence-caqueret":77,"maximo-perrone":73,"adrian-lahdo":57,"moise-kean":83,"jayden-addai":67,"jesus-rodriguez":74,"assane-diao":76,"anastasios-douvikas":73},inter:{"josep-martinez":75,"raffaele-di-gennaro":68,"ivan-provedel":82,"john-stones":82,"manuel-akanji":82,"benjamin-pavard":84,"carlos-augusto":81,"yann-bisseck":76,"federico-dimarco":85,"alessandro-bastoni":87,"djed-spence":78,"aleksandar-stankovic":66,"piotr-zielinski":80,"petar-sucic":74,"luis-henrique":78,"andy-diouf":75,"hakan-calhanoglu":86,"curtis-jones":80,"henrikh-mkhitaryan":83,"nicolo-barella":87,"marcus-thuram":85,"lautaro-martinez":88,"ange-yoan-bonny":76,"pio-esposito":71},roma:{"santiago-castro":76,"donyell-malen":79,"matias-soule":78,"paulo-dybala":86,"bryan-cristante":80,"lorenzo-pellegrini":80,"marten-de-roon":81,"manu-kone":79,"niccolo-pisilli":72,"rodrigo-mora":76,"devyne-rensch":74,"konstantinos-koulierakis":77,"evan-ndicka":81,"nahuel-molina":79,"mario-hermoso":80,"gianluca-mancini":83,"leonardo-balerdi":81,wesley:77,"daniele-ghilardi":72,"pierluigi-gollini":74,"mile-svilar":82},napoli:{"alex-meret":82,"nikita-contini":67,"vanja-milinkovic-savic":79,"benoit-badiashile":76,"amir-rrahmani":83,"rafa-marin":70,"mathias-olivera":78,"giovanni-di-lorenzo":83,"sam-beukema":78,"leonardo-spinazzola":78,"costantino-favasuli":65,"billy-gilmour":74,"scott-mctominay":85,"kevin-de-bruyne":87,"stanislav-lobotka":83,"frank-anguissa":82,"david-neres":81,"rasmus-hjlund":76,"lorenzo-lucca":76,"matteo-politano":81,"antonio-vergara":65,"alisson-santos":66,"noa-lang":80},dortmund:{"gregor-kobel":86,"patrick-drewes":71,"alexander-meyer":75,"waldemar-anton":82,"nico-schlotterbeck":85,"ramy-bensebaini":79,"joane-gadou":66,"daniel-svensson":77,"julian-ryerson":79,"filippo-mane":62,"jobe-bellingham":74,"felix-nmecha":82,"carney-chukwuemeka":76,"ethan-nwaneri":76,"konstantinos-karetsas":70,"marcel-sabitzer":80,"emre-can":82,"joey-veerman":79,"justin-lerma":64,"giannis-konstantelias":77,"serhou-guirassy":87,"maximilian-beier":79,"fabio-silva":79},bayern:{"harry-kane-balon":94,"manuel-neuer":84,"sven-ulreich":73,"jonas-urbig":74,"dayot-upamecano":85,"minjae-kim":82,"jonathan-tah":87,"alphonso-davies":84,"hiroki-ito":78,"sacha-boey":77,"josip-stanisic":78,"joshua-kimmich":89,"tom-bischof":76,"jamal-musiala":88,"konrad-laimer":82,"lennart-karl":63,"aleksandar-pavlovic":79,"serge-gnabry":82,"harry-kane":89,"luis-diaz":85,"michael-olise":86},colocolo:{"claudio-aquino":77,"fernando-de-paul":71,"arturo-vidal":73,"marcos-bolados":67,"jonathan-villagra":67,"felipe-mendez":71,"erick-wiemberg":68,"javier-correa":71,"eduardo-villanueva":60,"tomas-alarcon":69,"leandro-hernandez":63,"matias-fernandez":68,"javier-mendez":72,"lautaro-pastran":66,"joaquin-sosa":66,"ivan-roman":60,"maximiliano-romero":71,"alvaro-madrid":72,"jeyson-rojas":64},ucatolica:{"clemente-montes":70,"cristian-cuevas":69,"justo-giani":72,"juan-ignacio-diaz":68,"vicente-bernedo":68,"fernando-zampedri":74,"daniel-gonzalez":70,"agustin-garcia-basso":73,"fernando-zuqui":67,"alfred-canales":67,"jhojan-valencia":68,"jimmy-martinez":68,"matias-palavecino":70,"diego-valencia":66,"diego-corral":63,"eugenio-mena":68,"gary-medel":68,"sebastian-arancibia":65,"bernardo-cerezo":65,"branco-ampuero":72,"juan-francisco-rossel":63,"agustin-farias":63,"tomas-asta-buruaga":66,"dario-melo":62,"martin-gomez":60,"francisco-valdes":56,"matias-ignacio-perez":66},udechile:{"gabriel-castellon":72,"javier-altamirano":71,"charles-aranguiz":74,"cristopher-toselli":70,"fabian-hormazabal":69,"israel-poblete":68,"octavio-rivero":72,"nicolas-fernandez":66,"matias-zaldivia":71,"nicolas-ramirez":68,"marcelo-diaz":71,"marcelo-morales":66,"tobias-reinhart":65,"bianneider-tamayo":59,"juan-martin-lucero":75},river:{"mauro-arambarri":80,"angel-correa":78,"anibal-moreno":78,"thiago-almada":78,"nicolas-otamendi":78,"gonzalo-montiel":77,"sebastian-driussi":76,"tomas-galvan":76,"marcos-acuna":76,"lucas-martinez-quarta":76,"rafael-santos-borre":75,"lautaro-rivero":75,"lucas-beltran":75,"fausto-vera":74,"fabricio-bustos":74,"kendry-paez":74,"juan-portillo":73,"santiago-beltran":73,"francisco-ortega":72,"giovanni-gonzalez":72,"ezequiel-centurion":71,"lucas-silva":71,"tobias-andrada":69,"tobias-ramirez":68},boca:{"leandro-paredes":81,"sebastian-villa":77,"santiago-ascacibar":77,"alvaro-montero":76,"lautaro-di-lollo":76,"lautaro-blanco":76,"leandro-lozano":76,"miguel-angel-merentiel":76,"agustin-marchesin":75,"adam-bareiro":75,"malcom-braida":74,"carlos-palacios":74,"ayrton-costa":74,"rodrigo-battaglia":74,"enner-valencia":73,"milton-delgado":73,"alan-velasco":72,"kevin-zenon":72,"tomas-belmonte":72,"nicolas-figal":72,"angel-romero":71,"marco-pellegrino":71,"milton-gimenez":71,"leandro-brey":70},estudiantes:{"fernando-muslera":78,"tiago-palacios":76,"guido-carrillo":76,"gabriel-neves":75,"leandro-gonzalez-pirez":75,"edwuin-cetre":74,"ezequiel-piovi":74,"eros-mancuso":74,"santiago-nunez":74,"gaston-benedetti":74,"alexis-castro":73,"brian-aguirre":73,"jose-sosa":73,"joaquin-tobio-burgos":73,"joaquin-correa":73,"eric-meza":72,"santiago-arzamendia":72,"tomas-palacios":72,"jalil-elias":71,"fabricio-iacovich":70,"fabricio-perez":70,"baltasar-rodriguez":70,"lucas-alario":70,"ramiro-funes-mori":69},intermiami:{"lionel-messi-fw11":96,"lionel-messi":89,"rodrigo-de-paul":83,casemiro:83,"luis-suarez":78,"german-berterame":77,"dayne-st-clair":73,reguilon:72,"tadeo-allende":71,"facundo-mura":71,"telasco-segovia":71,"yannick-bright":71,"matias-galarza":69,micael:69,"david-ayala":68,"maximiliano-falcon":68,"gonzalo-lujan":68,"ian-fray":66,"mateo-silvetti":65,"luis-barraza":64,"rocco-rios-novo":63,"daniel-pinter":59,"santiago-morales":58,"fricio-caicedo":58,"israel-boatwright":55},montreal:{"alexis-sanchez":75,"prince-owusu":73,"matty-longstaff":69,"wikelman-carmona":68,"brayan-ceballos":68,"brayan-vera":68,"dani-pereira":67,"victor-loturi":67,"dante-sealy":66,"luca-petrasso":66,"samuel-piette":66,"frankie-amaya":65,"jalen-neal":65,"hennadii-synchuk":65,"efrain-morales":64,"dawid-bugaj":64,"daniel-rios":64,"sebastian-breza":61,"olger-escobar":61,"brandan-craig":61,"fabian-herbers":61,"aleksandr-guboglo":60,"bode-hidalgo":60,"ivan-losenko":55},lafc:{"son-heung-min":81,"denis-bouanga":79,"hugo-lloris":75,"mark-delgado":74,"armindo-sieb":71,"leo-walta":71,"ryan-hollingshead":71,"timothy-tillman":71,"ryan-porteous":71,"aaron-long":70,"sergi-palencia":70,"eddie-segura":70,"nkosi-tafari":69,"mathieu-choiniere":68,"yevgen-cheberko":67,"tyler-boyd":66,"jeremy-ebobisse":66,"jacob-shaffelburg":65,"igor-jesus":65,"ryan-raposo":63,"thomas-hasal":60,"kenny-nielsen":59,"cabral-carter":58,"jude-terry":57},alnassr:{"cristiano-balon-all-time":96,"cristiano-ronaldo":84,"joao-felix":83,"kingsley-coman":83,"inigo-martinez":83,"sadio-mane":82,"mohamed-simakan":82,bento:80,"samu-costa":78,angelo:76,"abdulelah-al-amri":73,"sultan-al-ghannam":71,"nawaf-boushal":71,"nawaf-al-aqidi":71,"ayman-yahya":70,"abdullah-al-khaibari":69,"abdullah-al-hamdan":66,"ali-al-hassan":65,"nader-al-sharari":65,"saad-al-nasser":64,"salem-al-najdi":62,"raghid-al-najjar":61,"sami-al-najai":61,"haydeer-abdulkareem":61,"abdulmalik-al-jaber":59},alhilal:{"ruben-neves":85,"sergej-milinkovic-savic":84,"ollie-watkins":83,"theo-hernandez":82,"yassine-bounou":82,"kalidou-koulibaly":82,"salem-al-dawsari":80,"gabriel-martinelli":80,"crysencio-summerville":78,"hassan-tombakti":74,"mohammed-kanno":74,"mohamed-kader-meite":72,"sultan-mandash":70,"ali-lajami":69,"nasser-al-dawsari":69,"mohammed-al-owais":69,"muteb-al-harbi":68,"hamad-al-yami":66,"saimon-bouabre":66,"yusuf-akcicek":66,"mohammed-mahzari":65,"murad-hawsawi":63,"nawaf-al-habashi":62,"mohammed-al-rubaie":62},alittihad:{"danilo-pereira":82,"youssef-en-nesyri":80,"richard-rios":78,"steven-bergwijn":78,"houssem-aouar":78,"predrag-rajkovic":77,"roger-fernandes":75,"dion-lopy":73,"muhannad-al-shanqeeti":72,"george-ilenikhena":72,"mahamadou-doumbia":71,"hassan-kadish":70,"marwan-al-sahafi":69,"jan-carlo-simic":69,"mukhtar-ali":68,"ahmed-sharahili":68,"saleh-al-shehri":68,"ahmed-al-ghamdi":66,"bryant-ortega":66,"fawaz-al-sagour":64,"faris-abdi":64,"saad-al-mousa":64,"hamed-al-ghamdi":61,"stephane-keller":61},atletico:{"jan-oblak":88,"julian-alvarez":86,"marcos-llorente":85,grimaldo:85,"ademola-lookman":83,"morten-hjulmand":83,"pablo-barrios":83,"david-hancko":83,"alex-baena":83,"alexander-sorloth":83,giuliano:82,"juan-musso":82,"cristian-romero":82,pubill:81,koke:81,"robin-le-normand":81,"jonathan-david":80,"johnny-cardoso":80,"lee-kang-in":80,"obed-vargas":72,"rodri-mendoza":71,"arnau-ortiz":69,"aleksa-puric":67,"salvi-esquivel":64,"miguel-cubo":63,"dani-martinez":63},milan:{"mike-maignan":87,"adrien-rabiot":85,"luka-modric":85,"christian-pulisic":83,"mario-gila":81,"fikayo-tomori":80,"alexis-saelemaekers":80,"goncalo-ramos":80,"matteo-gabbia":80,"ruben-loftus-cheek":79,"diego-moreira":79,"samuel-chukwueze":78,"strahinja-pavlovic":78,"pervis-estupinan":78,"ardon-jashari":76,"pietro-terracciano":76,"omari-hutchinson":76,"koni-de-winter":75,"davide-bartesaghi":74,"yunus-musah":73,"filippo-terracciano":71,"warren-bondo":70,"sankhoun-diawara":69,"alphadjo-cisse":66,"francesco-camarda":66,"christian-comotto":65,"lorenzo-torriani":62}},C={realmadrid:{courtois:90,lunin:80,asencio:78,huijsen:81,trent:84,konate:84,cucurella:86,carreras:81,rudiger:83,mendy:80,dumfries:83,camavinga:81,valverde:87,"arda-guler":83,endrick:79,rodrygo:84,espi:77,brahim:81,"yan-diomande":84},barcelona:{"joan-garcia":86,szczesny:81,livakovic:78,cancelo:83,balde:82,cubarsi:86,christensen:79,"gerard-martin":79,kounde:85,"eric-garcia":85,fermin:85,pedri:90,"dani-olmo":84,"de-jong":86,"marc-bernal":78,"gabriel-jesus":79,"lamine-yamal":90,raphinha:88,adeyemi:82,gordon:82,bardghji:74},manutd:{"senne-lammens":82,"karl-darlow":76,"andre-onana":78,"diogo-dalot":78,"harry-maguire":82,"lisandro-martinez":82,"patrick-chinazaekpere-dorgu":78,"ayden-heaven":75,"harry-amass":69,"mason-mount":78,"bruno-fernandes":89,"carlos-baleba":80,"manuel-ugarte":77,"kobbie-mainoo":81,"marcus-rashford":82,"matheus-cunha":84,"bryan-mbeumo":84,"benjamin-sesko":82},mancity:{"marcus-bettinelli":69,"geronimo-rulli":80,"ruben-dias":87,"marc-guehi":85,"vitor-reis":76,"josko-gvardiol":85,"matheus-nunes":83,"abdukodir-khusanov":82,"elliot-anderson":84,"mateo-kovacic":81,"rayan-cherki":86,"enzo-fernandez":86,"ayyoub-bouaddi":80,"nico-o-reilly":83,"phil-foden":84,"iliman-ndiaye":82,"erling-haaland":91,"jeremy-doku":84,allan:67,"antoine-semenyo":85},chelsea:{"teddy-sharman-lowe":64,"mike-penders":78,"marco-palestra":78,"maxence-lacroix":82,"reece-james":84,"pep-chavarria":79,"aaron-anselmino":72,"josh-acheampong":75,"valentin-barco":79,"jordan-henderson":78,"moises-caicedo":86,"pedro-neto":81,"joao-pedro":83,"jamie-gittens":77,"morgan-rogers":84,"danny-welbeck":80,"estevao-willian":80},liverpool:{"alisson-becker":87,"giorgi-mamardashvili":83,"vitezslav-jaros":72,"virgil-van-dijk":88,"jeremy-jacquet":77,"milos-kerkez":81,"conor-bradley":79,"giovanni-leoni":71,"kostas-tsimikas":76,"jeremie-frimpong":81,"ronald-araujo":80,"wataru-endo":78,"florian-wirtz":86,"dominik-szoboszlai":86,"alexis-mac-allister":84,"trey-nyoni":67,"alexander-isak":86,"federico-chiesa":80,"cody-gakpo":82,"hugo-ekitike":85,"victor-munoz":79,"bradley-barcola":85,"rio-ngumoha":75},tottenham:{"antonin-kinsky":77,"andy-robertson":80,"tosin-adarabioyo":77,"marcos-senesi":82,"jan-paul-van-hecke":81,"destiny-udogie":79,"pedro-porro":83,"ben-davies":74,"micky-van-de-ven":81,"xavi-simons":81,"conor-gallagher":78,"james-maddison":82,"archie-gray":77,"lucas-bergvall":78,"sandro-tonali":85,"mateus-fernandes":80,"wilson-odobert":78,"rodrigo-bentancur":79,"mathys-tel":78,savio:80,"dominic-solanke":79,"mohammed-kudus":81,"dejan-kulusevski":81,"omar-marmoush":82,"mykhailo-mudryk":75},arsenal:{"david-raya":88,"kepa-arrizabalaga":78,"illan-meslier":71,"william-saliba":88,"cristhian-mosquera":78,"ben-white":81,"piero-hincapie":84,"gabriel-magalhaes":89,"jurrien-timber":84,"ezri-konsa":84,"riccardo-calafiori":82,"martin-odegaard":86,"eberechi-eze":84,"martin-zubimendi":84,"declan-rice":88,"bukayo-saka":87,"viktor-gyokeres":86,"christos-tzolis":82,"kai-havertz":81},betis:{"alvaro-valles":77,"diego-conde":76,"hector-bellerin":76,"diego-llorente":79,natan:79,"fran-garcia":77,"angel-ortiz":70,"junior-firpo":74,"pablo-fornals":81,"g-lo-celso":80,isco:83,cucho:79,"ez-abde":81,"r-riquelme":76,"troy-parrott":78},psg:{"achraf-hakimi":88,"lucas-beraldo":79,"illia-zabarnyi":80,"khvicha-kvaratskhelia":89,"fabian-ruiz":86,"ferran-torres":84,"maghnes-akliouche":81,"desire-doue":86,vitinha:90,"mika-godts":78,"senny-mayulu":79,"nuno-mendes":89,"lucas-chevalier":80,"warren-zaire-emery":83,"matvey-safonov":83,"willian-pacho":89,"joao-neves":88},como:{"jean-butez":78,"robert-sanchez":80,"trevoh-chalobah":80,"jacobo-ramon":76,"alex-valle":75,"ivan-smolcic":75,"marc-oliver-kempf":76,"mattia-liberali":68,"luis-milla":81,"martin-baturina":79,"lucas-da-cunha":78,"nicolas-paz":84,"maxence-caqueret":78,"maximo-perrone":78,"adrian-lahdo":60,"moise-kean":82,"jayden-addai":71,"jesus-rodriguez":76,"anastasios-douvikas":78},inter:{"josep-martinez":76,"ivan-provedel":83,"manuel-akanji":83,"benjamin-pavard":80,"carlos-augusto":80,"yann-bisseck":78,"federico-dimarco":86,"alessandro-bastoni":86,"djed-spence":80,"aleksandar-stankovic":76,"piotr-zielinski":82,"petar-sucic":78,"luis-henrique":77,"andy-diouf":76,"hakan-calhanoglu":85,"henrikh-mkhitaryan":81,"lautaro-martinez":87,"ange-yoan-bonny":78,"pio-esposito":77},roma:{"santiago-castro":77,"donyell-malen":83,"matias-soule":80,"paulo-dybala":85,"bryan-cristante":81,"lorenzo-pellegrini":78,"marten-de-roon":80,"manu-kone":81,"niccolo-pisilli":74,"rodrigo-mora":77,"devyne-rensch":75,"konstantinos-koulierakis":76,"evan-ndicka":83,"nahuel-molina":77,"mario-hermoso":81,"gianluca-mancini":84,"leonardo-balerdi":79,wesley:80,"daniele-ghilardi":74,"mile-svilar":85},napoli:{"alex-meret":81,"vanja-milinkovic-savic":80,"rafa-marin":76,"mathias-olivera":77,"giovanni-di-lorenzo":82,"leonardo-spinazzola":80,"costantino-favasuli":69,"billy-gilmour":75,"scott-mctominay":86,"kevin-de-bruyne":85,"rasmus-hjlund":78,"lorenzo-lucca":75,"matteo-politano":80,"antonio-vergara":69,"alisson-santos":74,"noa-lang":79},dortmund:{"gregor-kobel":87,"alexander-meyer":74,"waldemar-anton":84,"nico-schlotterbeck":87,"joane-gadou":68,"daniel-svensson":79,"julian-ryerson":82,"filippo-mane":65,"jobe-bellingham":77,"felix-nmecha":85,"carney-chukwuemeka":78,"ethan-nwaneri":75,"konstantinos-karetsas":76,"marcel-sabitzer":81,"emre-can":81,"joey-veerman":82,"justin-lerma":66,"giannis-konstantelias":79,"serhou-guirassy":85,"maximilian-beier":81,"fabio-silva":78},bayern:{"manuel-neuer":81,"jonas-urbig":79,"dayot-upamecano":87,"minjae-kim":83,"alphonso-davies":82,"sacha-boey":75,"josip-stanisic":80,"joshua-kimmich":88,"tom-bischof":79,"jamal-musiala":87,"konrad-laimer":85,"lennart-karl":77,"aleksandar-pavlovic":83,"serge-gnabry":83,"harry-kane":90,"luis-diaz":88,"michael-olise":90},colocolo:{"matias-fernandez":69}},R=(I,se)=>C[I]&&C[I][se]||E[I][se],N={realmadrid:{courtois:"POR",lunin:"POR",asencio:"DFC/LD",militao:"DFC",huijsen:"DFC",trent:"LD",konate:"DFC",cucurella:"LI",carreras:"LI",rudiger:"DFC",mendy:"LI",dumfries:"LD","bellingham-fw11":"MC",bellingham:"MC",camavinga:"MC/LI",valverde:"MC/LD",tchouameni:"MC/DFC","arda-guler":"MD/MC",bernardo:"MC/MD","vini-jr":"EI/DC",endrick:"DC/ED","mbappe-fw11":"DC/EI",mbappe:"DC/EI","mbappe-mvp":"DC/EI","mbappe-dictador":"DC/EI",rodrygo:"ED/DC",espi:"DC",brahim:"ED/EI","yan-diomande":"EI/ED"},barcelona:{"joan-garcia":"POR",szczesny:"POR",livakovic:"POR",cancelo:"LD/LI",balde:"LI","cubarsi-fw11":"DFC",cubarsi:"DFC",christensen:"DFC/MC","gerard-martin":"LI/DFC",kounde:"LD/DFC","eric-garcia":"DFC/LD",gavi:"MC",fermin:"MC/EI",pedri:"MC","rodri-fw11":"MC",rodri:"MC","dani-olmo":"MC/DC","de-jong":"MC","marc-bernal":"MC","gabriel-jesus":"DC/MC","lamine-yamal-fw11":"ED","lamine-yamal":"ED",raphinha:"EI",adeyemi:"ED/EI",gordon:"EI/ED",bardghji:"ED"},manutd:{"senne-lammens":"POR","karl-darlow":"POR","tom-heaton":"POR","andre-onana":"POR","diogo-dalot":"LD/LI","noussair-mazraoui":"LD/DFC","matthijs-de-ligt":"DFC","harry-maguire":"DFC","lisandro-martinez":"DFC","patrick-chinazaekpere-dorgu":"LI","leny-yoro":"DFC","luke-shaw":"DFC/LI","ayden-heaven":"DFC/LI","harry-amass":"LI","mason-mount":"MC/ED","bruno-fernandes":"MC","andrey-santos":"MC","youri-tielemans":"MC","carlos-baleba":"MC","manuel-ugarte":"MC","kobbie-mainoo":"MC","marcus-rashford":"EI/DC","matheus-cunha":"EI/MC","joshua-zirkzee":"DC/MC",amad:"ED/MC","bryan-mbeumo":"ED/DC","benjamin-sesko":"DC"},mancity:{"gianluigi-donnarumma":"POR","marcus-bettinelli":"POR","geronimo-rulli":"POR","ruben-dias":"DFC","marc-guehi":"DFC","rayan-ait-nouri":"LI","vitor-reis":"DFC","josko-gvardiol":"LI/DFC","matheus-nunes":"LD/MC","abdukodir-khusanov":"DFC","rico-lewis":"LD/LI","elliot-anderson":"MC","mateo-kovacic":"MC","rayan-cherki":"ED/MD","enzo-fernandez":"MC","ayyoub-bouaddi":"MC","nico-o-reilly":"LI/MC","phil-foden":"ED/MC","iliman-ndiaye":"EI","erling-haaland-fw11":"DC","erling-haaland":"DC","jeremy-doku":"EI/ED",allan:"DC","antoine-semenyo":"ED/EI"},chelsea:{"emiliano-martinez":"POR","teddy-sharman-lowe":"POR","mike-penders":"POR","gaga-slonina":"POR","marco-palestra":"LD/ED","wesley-fofana":"DFC","maxence-lacroix":"DFC","levi-colwill":"DFC","jorrel-hato":"LI/DFC","reece-james":"LD","malo-gusto":"LD","pep-chavarria":"LI","aaron-anselmino":"DFC","josh-acheampong":"LD/DFC","valentin-barco":"LI/MI","jordan-henderson":"MC","moises-caicedo":"MC","romeo-lavia":"MC","pedro-neto":"ED/EI","joao-pedro":"DC/MC","jamie-gittens":"EI","morgan-rogers":"ED/MC","danny-welbeck":"DC","emmanuel-emegha":"DC","geovany-quenda":"ED/EI","estevao-willian":"ED/MC"},liverpool:{"alisson-becker":"POR","giorgi-mamardashvili":"POR","freddie-woodman":"POR","vitezslav-jaros":"POR","harvey-davies":"POR","joe-gomez":"DFC/LD","virgil-van-dijk":"DFC","jeremy-jacquet":"DFC","milos-kerkez":"LI","conor-bradley":"LD","giovanni-leoni":"DFC","kostas-tsimikas":"LI","jeremie-frimpong":"LD/ED","ronald-araujo":"DFC/LD","wataru-endo":"MC","florian-wirtz":"MC/DC","dominik-szoboszlai":"MC","alexis-mac-allister":"MC","ryan-gravenberch":"MC","trey-nyoni":"MC","alexander-isak":"DC","federico-chiesa":"ED/EI","cody-gakpo":"EI","hugo-ekitike":"DC/MC","victor-munoz":"EI","bradley-barcola":"EI/ED","lewis-koumas":"ED/EI","rio-ngumoha":"EI"},tottenham:{"antonin-kinsky":"POR","martin-dubravka":"POR","brandon-austin":"POR","andy-robertson":"LI","tosin-adarabioyo":"DFC","marcos-senesi":"DFC","jan-paul-van-hecke":"DFC","destiny-udogie":"LI","pedro-porro":"LD","ben-davies":"DFC","micky-van-de-ven":"DFC","xavi-simons":"MC/MI","conor-gallagher":"MC/MI","james-maddison":"MC","archie-gray":"MC/DFC","lucas-bergvall":"MC","sandro-tonali":"MC","mateus-fernandes":"MC","wilson-odobert":"EI/ED","rodrigo-bentancur":"MC",richarlison:"DC/EI","mathys-tel":"DC/EI",savio:"ED/EI","dominic-solanke":"DC","mohammed-kudus":"ED/EI","dejan-kulusevski":"ED/MC","omar-marmoush":"DC/MC","mykhailo-mudryk":"EI/ED"},arsenal:{"david-raya-fw11":"POR","david-raya":"POR","kepa-arrizabalaga":"POR","illan-meslier":"POR","william-saliba":"DFC","cristhian-mosquera":"DFC","ben-white":"LD","piero-hincapie":"DFC/LI","gabriel-magalhaes":"DFC","jurrien-timber":"LD/LI","ezri-konsa":"DFC/LD","riccardo-calafiori":"LI/DFC","myles-lewis-skelly":"LI/MC","martin-odegaard":"MC","eberechi-eze":"MC/EI","mikel-merino":"MC/DC","martin-zubimendi":"MC","bruno-guimaraes":"MC","declan-rice":"MC","bukayo-saka":"ED","viktor-gyokeres":"DC","christos-tzolis":"EI","noni-madueke":"ED","kai-havertz":"DC/MC"},betis:{"alvaro-valles":"POR","diego-conde":"POR","hector-bellerin":"LD","diego-llorente":"DFC",natan:"DFC","marc-bartra":"DFC","fran-garcia":"LI","angel-ortiz":"LD","valentin-gomez":"DFC/LI","junior-firpo":"LI","f-bernal":"DFC/MC","pablo-fornals":"MC/MD","iker-losada":"MC/MD","n-deossa":"MC","g-lo-celso":"MC","marc-roca":"MC",isco:"MC/MI","dani-ceballos":"MC",antony:"ED",cucho:"DC/MC","ez-abde":"EI","r-riquelme":"EI/ED","troy-parrott":"DC","aitor-ruibal":"LD/ED","j-morante":"MC"},psg:{"achraf-hakimi-fw11":"LD","achraf-hakimi":"LD","lucas-beraldo":"DFC/LI",marquinhos:"DFC","illia-zabarnyi":"DFC","khvicha-kvaratskhelia":"EI/ED","fabian-ruiz":"MC","ferran-torres":"EI/ED","ousmane-dembele":"DC/ED","maghnes-akliouche":"MD/MC","lucas-digne":"LI","desire-doue":"ED/EI","vitinha-fw11":"MC",vitinha:"MC","lucas-hernandez":"DFC/LI","mika-godts":"EI","senny-mayulu":"MC","nuno-mendes-fw11":"LI","nuno-mendes":"LI","lucas-chevalier":"POR","warren-zaire-emery":"MC","matvey-safonov":"POR","willian-pacho":"DFC","joao-neves":"MC"},como:{"jean-butez":"POR","mauro-vigorito":"POR","robert-sanchez":"POR","willy-kambwala":"DFC","trevoh-chalobah":"DFC/LD","yan-couto":"LD","jacobo-ramon":"DFC","alex-valle":"LI","ivan-smolcic":"LD","marc-oliver-kempf":"DFC","edoardo-goldaniga":"DFC","alberto-dossena":"DFC","samuele-ricci":"MC","mattia-liberali":"ED/MD","luis-milla":"MC","martin-baturina":"MC","lucas-da-cunha":"MC","nicolas-paz":"MC","maxence-caqueret":"MC","maximo-perrone":"MC","adrian-lahdo":"MC","moise-kean":"DC","jayden-addai":"ED","jesus-rodriguez":"EI/ED","assane-diao":"EI/ED","anastasios-douvikas":"DC"},inter:{"josep-martinez":"POR","raffaele-di-gennaro":"POR","ivan-provedel":"POR","john-stones":"DFC/LD","manuel-akanji":"DFC","benjamin-pavard":"DFC","carlos-augusto":"LI/DFC","yann-bisseck":"DFC","federico-dimarco":"LI","alessandro-bastoni":"DFC","djed-spence":"LD/LI","aleksandar-stankovic":"MC/DFC","piotr-zielinski":"MC","petar-sucic":"MC","luis-henrique":"MD/MI","andy-diouf":"MC","hakan-calhanoglu":"MC","curtis-jones":"MC","henrikh-mkhitaryan":"MC","nicolo-barella":"MC","marcus-thuram":"DC","lautaro-martinez":"DC","ange-yoan-bonny":"DC/MC","pio-esposito":"DC"},roma:{"santiago-castro":"DC","donyell-malen":"ED/EI","matias-soule":"ED/MC","paulo-dybala":"DC/MC","bryan-cristante":"MC","lorenzo-pellegrini":"MC","marten-de-roon":"MC","manu-kone":"MC","niccolo-pisilli":"MC","rodrigo-mora":"MC/EI","devyne-rensch":"LD/DFC","konstantinos-koulierakis":"DFC","evan-ndicka":"DFC","nahuel-molina":"LD","mario-hermoso":"DFC","gianluca-mancini":"DFC","leonardo-balerdi":"DFC",wesley:"LD","daniele-ghilardi":"DFC","pierluigi-gollini":"POR","mile-svilar":"POR"},napoli:{"alex-meret":"POR","nikita-contini":"POR","vanja-milinkovic-savic":"POR","benoit-badiashile":"DFC","amir-rrahmani":"DFC","rafa-marin":"DFC","mathias-olivera":"LI","giovanni-di-lorenzo":"LD/DFC","sam-beukema":"DFC","leonardo-spinazzola":"LI","costantino-favasuli":"MD/LD","billy-gilmour":"MC","scott-mctominay":"MC","kevin-de-bruyne":"MC","stanislav-lobotka":"MC","frank-anguissa":"MC","david-neres":"EI","rasmus-hjlund":"DC","lorenzo-lucca":"DC","matteo-politano":"ED","antonio-vergara":"ED/MC","alisson-santos":"EI/ED","noa-lang":"EI"},dortmund:{"gregor-kobel":"POR","patrick-drewes":"POR","alexander-meyer":"POR","waldemar-anton":"DFC","nico-schlotterbeck":"DFC","ramy-bensebaini":"LI/DFC","joane-gadou":"DFC","daniel-svensson":"LI/MC","julian-ryerson":"LD/LI","filippo-mane":"DFC/LD","jobe-bellingham":"MC","felix-nmecha":"MC","carney-chukwuemeka":"MC","ethan-nwaneri":"ED/MC","konstantinos-karetsas":"MC/ED","marcel-sabitzer":"MC","emre-can":"DFC/MC","joey-veerman":"MC","justin-lerma":"MI/MC","giannis-konstantelias":"MC/ED","serhou-guirassy":"DC","maximilian-beier":"DC/ED","fabio-silva":"DC/EI"},bayern:{"harry-kane-balon":"DC","manuel-neuer":"POR","sven-ulreich":"POR","jonas-urbig":"POR","dayot-upamecano":"DFC","minjae-kim":"DFC","jonathan-tah":"DFC","alphonso-davies":"LI/MI","hiroki-ito":"DFC/LI","sacha-boey":"LD","josip-stanisic":"DFC/LD","joshua-kimmich":"MC/LD","tom-bischof":"MC/MD","jamal-musiala":"MC/MI","konrad-laimer":"MC/LD","lennart-karl":"MC/MD","aleksandar-pavlovic":"MC","serge-gnabry":"EI/ED","harry-kane":"DC","luis-diaz":"EI/DC","michael-olise":"ED"},colocolo:{"claudio-aquino":"MC","fernando-de-paul":"POR","arturo-vidal":"MC","marcos-bolados":"ED/MD","jonathan-villagra":"DFC","felipe-mendez":"MC/MD","erick-wiemberg":"LI/DFC","javier-correa":"DC","eduardo-villanueva":"POR","tomas-alarcon":"MC","leandro-hernandez":"EI/MI","matias-fernandez":"LD/MD","javier-mendez":"DFC/MC","lautaro-pastran":"EI/MI","joaquin-sosa":"DFC/LI","ivan-roman":"DFC","maximiliano-romero":"DC/EI","alvaro-madrid":"MC","jeyson-rojas":"LD/DFC"},ucatolica:{"clemente-montes":"MI/MD","cristian-cuevas":"MI/LI","justo-giani":"MC/MD","juan-ignacio-diaz":"DFC/LI","vicente-bernedo":"POR","fernando-zampedri":"DC","daniel-gonzalez":"DFC/LD","agustin-garcia-basso":"DFC/LI","fernando-zuqui":"MC","alfred-canales":"MC","jhojan-valencia":"MC","jimmy-martinez":"MC","matias-palavecino":"MC/MI","diego-valencia":"DC/MD","diego-corral":"MI/MD","eugenio-mena":"LI/MI","gary-medel":"MC/DFC","sebastian-arancibia":"LD","bernardo-cerezo":"LD/LI","branco-ampuero":"DFC/LD","juan-francisco-rossel":"MC/MI","agustin-farias":"MC","tomas-asta-buruaga":"DFC/LD","dario-melo":"POR","martin-gomez":"MC","francisco-valdes":"POR","matias-ignacio-perez":"DFC"},udechile:{"gabriel-castellon":"POR","javier-altamirano":"MC","charles-aranguiz":"MC","cristopher-toselli":"POR","fabian-hormazabal":"LD/MD","israel-poblete":"MC","octavio-rivero":"DC","nicolas-fernandez":"LD/MD","matias-zaldivia":"DFC","nicolas-ramirez":"DFC","marcelo-diaz":"MC","marcelo-morales":"LI/MI","tobias-reinhart":"MC","bianneider-tamayo":"DFC","juan-martin-lucero":"DC"},river:{"mauro-arambarri":"MC","angel-correa":"MC/MI","anibal-moreno":"MC","thiago-almada":"MC/MD","nicolas-otamendi":"DFC","gonzalo-montiel":"LD/MD","sebastian-driussi":"DC/MC","tomas-galvan":"MC/MI","marcos-acuna":"LI/MI","lucas-martinez-quarta":"DFC","rafael-santos-borre":"DC/MC","lautaro-rivero":"DFC/LI","lucas-beltran":"DC/MI","fausto-vera":"MC/DFC","fabricio-bustos":"LD/MD","kendry-paez":"MC/MD","juan-portillo":"DFC/MC","santiago-beltran":"POR","francisco-ortega":"LI","giovanni-gonzalez":"LD/DFC","ezequiel-centurion":"POR","lucas-silva":"MC","tobias-andrada":"MC/MD","tobias-ramirez":"DFC"},boca:{"leandro-paredes":"MC","sebastian-villa":"DC/MI","santiago-ascacibar":"MC/MD","alvaro-montero":"POR","lautaro-di-lollo":"DFC","lautaro-blanco":"LI/MI","leandro-lozano":"LD/MD","miguel-angel-merentiel":"DC","agustin-marchesin":"POR","adam-bareiro":"DC","malcom-braida":"MI/LI","carlos-palacios":"MC/MI","ayrton-costa":"DFC","rodrigo-battaglia":"MC/DFC","enner-valencia":"DC/MI","milton-delgado":"MC","alan-velasco":"MI/MD","kevin-zenon":"MI/MC","tomas-belmonte":"MC","nicolas-figal":"DFC","angel-romero":"ED/MD","marco-pellegrino":"DFC","milton-gimenez":"DC","leandro-brey":"POR"},estudiantes:{"fernando-muslera":"POR","tiago-palacios":"MD/MC","guido-carrillo":"DC","gabriel-neves":"MC","leandro-gonzalez-pirez":"DFC","edwuin-cetre":"MI/ED","ezequiel-piovi":"MC","eros-mancuso":"LD/LI","santiago-nunez":"DFC","gaston-benedetti":"LI/MI","alexis-castro":"MC/MI","brian-aguirre":"EI/MD","jose-sosa":"MC/DC","joaquin-tobio-burgos":"MI/MC","joaquin-correa":"DC/MC","eric-meza":"LD/MD","santiago-arzamendia":"LI/MI","tomas-palacios":"DFC","jalil-elias":"MC/MD","fabricio-iacovich":"POR","fabricio-perez":"MI/MD","baltasar-rodriguez":"MC/MI","lucas-alario":"DC","ramiro-funes-mori":"DFC"},intermiami:{"lionel-messi-fw11":"ED/DC","lionel-messi":"MC/MD","rodrigo-de-paul":"MC/MD",casemiro:"MC","luis-suarez":"DC/MC","german-berterame":"DC/ED","dayne-st-clair":"POR",reguilon:"LI","tadeo-allende":"MD/MI","facundo-mura":"LD/LI","telasco-segovia":"MC/MI","yannick-bright":"MC","matias-galarza":"MC/MI",micael:"DFC","david-ayala":"MC","maximiliano-falcon":"DFC","gonzalo-lujan":"DFC/LD","ian-fray":"LD/DFC","mateo-silvetti":"MD/MI","luis-barraza":"POR","rocco-rios-novo":"POR","daniel-pinter":"EI/MD","santiago-morales":"MC/MD","fricio-caicedo":"DFC","israel-boatwright":"LD"},montreal:{"alexis-sanchez":"DC/MC","prince-owusu":"DC","matty-longstaff":"MC","wikelman-carmona":"MI/MD","brayan-ceballos":"DFC","brayan-vera":"DFC/LI","dani-pereira":"MC","victor-loturi":"MC","dante-sealy":"MD/MI","luca-petrasso":"LI/DFC","samuel-piette":"MC","frankie-amaya":"MC","jalen-neal":"DFC","hennadii-synchuk":"MD/MC","efrain-morales":"DFC","dawid-bugaj":"LD/MD","daniel-rios":"DC","sebastian-breza":"POR","olger-escobar":"MC/ED","brandan-craig":"DFC/MC","fabian-herbers":"MC/MI","aleksandr-guboglo":"LD/LI","bode-hidalgo":"LD/DFC","ivan-losenko":"MC"},lafc:{"son-heung-min":"DC/MI","denis-bouanga":"EI/MI","hugo-lloris":"POR","mark-delgado":"MC","armindo-sieb":"DC/MC","leo-walta":"MC","ryan-hollingshead":"LI/LD","timothy-tillman":"MC/MI","ryan-porteous":"DFC","aaron-long":"DFC","sergi-palencia":"LD/LI","eddie-segura":"DFC/LD","nkosi-tafari":"DFC","mathieu-choiniere":"MC/MI","yevgen-cheberko":"DFC","tyler-boyd":"MD/MI","jeremy-ebobisse":"DC/MC","jacob-shaffelburg":"MD/LI","igor-jesus":"MC/DFC","ryan-raposo":"MD/LI","thomas-hasal":"POR","kenny-nielsen":"DFC","cabral-carter":"POR","jude-terry":"MC"},alnassr:{"cristiano-balon-all-time":"DC","cristiano-ronaldo":"DC","joao-felix":"MC/MI","kingsley-coman":"MD/MI","inigo-martinez":"DFC/LI","sadio-mane":"MI/MD","mohamed-simakan":"DFC/LD",bento:"POR","samu-costa":"MC",angelo:"MC/MD","abdulelah-al-amri":"DFC","sultan-al-ghannam":"LD/MD","nawaf-boushal":"LI/LD","nawaf-al-aqidi":"POR","ayman-yahya":"LI/MD","abdullah-al-khaibari":"MC","abdullah-al-hamdan":"DC/MC","ali-al-hassan":"MC","nader-al-sharari":"DFC/LD","saad-al-nasser":"LI/MC","salem-al-najdi":"LI","raghid-al-najjar":"POR","sami-al-najai":"MC/MD","haydeer-abdulkareem":"MC","abdulmalik-al-jaber":"MC"},alhilal:{"ruben-neves":"MC/DFC","sergej-milinkovic-savic":"MC/DC","ollie-watkins":"DC","theo-hernandez":"LI/MI","yassine-bounou":"POR","kalidou-koulibaly":"DFC","salem-al-dawsari":"MI/EI","gabriel-martinelli":"EI/MI","crysencio-summerville":"MI/MD","hassan-tombakti":"DFC","mohammed-kanno":"MC/DFC","mohamed-kader-meite":"DC","sultan-mandash":"MD/MI","ali-lajami":"DFC","nasser-al-dawsari":"MC/LI","mohammed-al-owais":"POR","muteb-al-harbi":"LI/LD","hamad-al-yami":"LD/MD","saimon-bouabre":"MI/MD","yusuf-akcicek":"DFC","mohammed-mahzari":"LD/LI","murad-hawsawi":"MC/DFC","nawaf-al-habashi":"MI/DC","mohammed-al-rubaie":"POR"},alittihad:{"danilo-pereira":"DFC","youssef-en-nesyri":"DC","richard-rios":"MC","steven-bergwijn":"MC/MI","houssem-aouar":"MC/DC","predrag-rajkovic":"POR","roger-fernandes":"MI/MD","dion-lopy":"MC/DFC","muhannad-al-shanqeeti":"LD/LI","george-ilenikhena":"DC","mahamadou-doumbia":"MC","hassan-kadish":"LI/DFC","marwan-al-sahafi":"EI/MD","jan-carlo-simic":"DFC","mukhtar-ali":"MC","ahmed-sharahili":"DFC","saleh-al-shehri":"DC","ahmed-al-ghamdi":"MI/MD","bryant-ortega":"MC","fawaz-al-sagour":"LD/LI","faris-abdi":"LI","saad-al-mousa":"DFC","hamed-al-ghamdi":"MC","stephane-keller":"DFC"},atletico:{"jan-oblak":"POR","julian-alvarez":"DC/MC","marcos-llorente":"LD/MD",grimaldo:"LI/MI","ademola-lookman":"DC/EI","morten-hjulmand":"MC","pablo-barrios":"MC","david-hancko":"DFC/LI","alex-baena":"MI/MC","alexander-sorloth":"DC/ED",giuliano:"MD/ED","juan-musso":"POR","cristian-romero":"DFC",pubill:"DFC/LD",koke:"MC","robin-le-normand":"DFC","jonathan-david":"DC","johnny-cardoso":"MC","lee-kang-in":"ED/MD","obed-vargas":"MC/MI","rodri-mendoza":"MC","arnau-ortiz":"MI/EI","aleksa-puric":"DFC","salvi-esquivel":"POR","miguel-cubo":"DC","dani-martinez":"DFC/LI"},milan:{"mike-maignan":"POR","adrien-rabiot":"MC","luka-modric":"MC","christian-pulisic":"ED/MC","mario-gila":"DFC","fikayo-tomori":"DFC","alexis-saelemaekers":"LD/MD","goncalo-ramos":"DC","matteo-gabbia":"DFC","ruben-loftus-cheek":"MC","diego-moreira":"ED/MD","samuel-chukwueze":"ED/MD","strahinja-pavlovic":"DFC","pervis-estupinan":"LI/MI","ardon-jashari":"MC","pietro-terracciano":"POR","omari-hutchinson":"ED/MD","koni-de-winter":"DFC","davide-bartesaghi":"LI/MI","yunus-musah":"MC","filippo-terracciano":"DFC/LD","warren-bondo":"MC","sankhoun-diawara":"DFC/LI","alphadjo-cisse":"MC","francesco-camarda":"DC","christian-comotto":"MC","lorenzo-torriani":"POR"}},L={POR:"POR",LD:"DEF",LI:"DEF",DFC:"DEF",MC:"MED",MD:"MED",MI:"MED",ED:"DEL",EI:"DEL",DC:"DEL"},P=(I,se)=>N[I][se].split("/"),k={POR:"portero",LI:"lateral izquierdo",DFC:"central",LD:"lateral derecho",MC:"mediocentro",MI:"medio izquierdo",MD:"medio derecho",EI:"extremo izquierdo",DC:"delantero centro",ED:"extremo derecho"},Y={ok:0,incomodo:3,mal:10,porteria:25},U=new Set(["LD-MD","MD-LD","MD-ED","ED-MD","LI-MI","MI-LI","MI-EI","EI-MI"]);function V(I,se){if(se.includes(I))return{nivel:"ok",pen:Y.ok};if(I==="POR"||se.includes("POR"))return{nivel:"mal",pen:Y.porteria};let de=L[I];return se.some(_e=>L[_e]===de||U.has(_e+"-"+I))?{nivel:"incomodo",pen:Y.incomodo}:{nivel:"mal",pen:Y.mal}}let z=[76,82,87],q=[80,84,87],j=(I,se)=>se<=I[0]?0:se<=I[1]?1:se<=I[2]?2:3,ee=I=>j(z,I),fe=I=>j(q,I),Ne=new Set(["atletico","milan"]),Xe={comun:5,rara:1},at={comun:50,rara:1},X={normal:[6600,3e3,340,60],plus:[3e3,6800,150,50],ultimaPlus:[9300,700],v1:{futbol:[5500,3300,1e3,200],premier:[5500,3500,900,100]}},ie=[{key:"profes",prefijo:"p",label:"Profes",nombre:"DIE Collection",serie:"S01"},{key:"comp",prefijo:"c",label:"Componentes",nombre:"Componentes",serie:"S02"},{key:"futbol",prefijo:"g",label:"F\xFAtbol",nombre:"F\xFAtbol",serie:"S03",grupo:"futbol"}],Se=[{key:"profes",col:"profes",prefijo:"p",label:"Profes",mult:1},{key:"comp",col:"comp",prefijo:"c",label:"Componentes",mult:1},{key:"futbol",col:"futbol",prefijo:"g",label:"F\xFAtbol",mult:1,grupo:"futbol"},{key:"futbolplus",col:"futbol",prefijo:"h",label:"F\xFAtbol Plus",mult:2,grupo:"futbol"}],Ye=Object.fromEntries(Se.map(I=>[I.key,I])),be=I=>I==="futbol",et=Object.fromEntries(ie.map(I=>[I.key,I])),Je=[];i.forEach(I=>n.forEach(([se,de,_e])=>{let we=Je.length;Je.push({n:we,uid:se+"-"+I.key,person:se,num:we+1,name:de,vkey:I.key,vlabel:I.label,col:"profes",peso:1,tier:I.tier,shiny:e[_e],img:"cards/"+a[I.tier]+"/"+se+"-"+I.key+".webp",sub:I.tier===3?"Shiny "+e[_e][0]:I.label,acc:I.tier===3?e[_e][1]:I.tier===2?"#d49bff":t[I.tier].color})}));let oe=Je.length;o.forEach(I=>r.forEach(([se,de,_e])=>{let we=Je.length;Je.push({n:we,uid:se+"-"+I.key,person:se,num:we-oe+1,name:de,tipo:_e,vkey:I.key,vlabel:I.label,col:"comp",peso:I.peso||1,tier:I.tier,img:"cards/componentes/"+I.key+"/"+se+".webp",sub:I.label,acc:I.tier>=2?I.color:t[I.tier].color,tema:I.color})}));let pe=Je.length,ue=(I,se,[de,_e,we,,Ae,ve,Ce={}])=>{let je=Je.length,it=R(de,_e),pt=E[de][_e],Tt=ee(it),Qt=t[Tt],st=Ce.especial||Ne.has(de)?Tt:fe(pt),Ct=P(de,_e),on=L[Ct[0]];Je.push({n:je,uid:de+"-"+_e+"-"+t[st].key,person:Ce.person||de+"-"+_e,num:je-pe+1,name:we,vkey:Qt.key,vlabel:Qt.label,col:I,liga:se,peso:Ce.peso||1,pesoHoy:Ce.especial?Xe.rara:Xe.comun,tier:Tt,tierAntes:st,club:de,pos:on,posiciones:Ct,dorsal:Ae,pais:ve,media:it,mediaAntes:pt,img:"cards/"+se+"/"+de+"/"+_e+".webp",sub:Ce.sub||x[de],acc:Qt.color,...Ce.especial?{especial:Ce.especial,cinta:Ce.cinta,limitada:!!Ce.limitada}:{}})},K={AR:"Argentina",BR:"Brasil",CL:"Chile",CI:"Costa de Marfil",CM:"Camer\xFAn",DE:"Alemania",ENG:"Inglaterra",ES:"Espa\xF1a",FR:"Francia",HU:"Hungr\xEDa",IT:"Italia",NIR:"Irlanda del Norte",NL:"Pa\xEDses Bajos",PT:"Portugal",RU:"Rusia",SE:"Suecia"},Q=([I,se,de,_e,we])=>{let Ae=Je.length,ve=t[3],Ce=we.split("/");Je.push({n:Ae,uid:"leyendas-"+I+"-"+ve.key,person:"leyendas-"+I,num:Ae-pe+1,name:se,vkey:ve.key,vlabel:ve.label,col:"futbol",liga:"leyendas",peso:1,pesoHoy:Xe.rara,tier:3,tierAntes:3,club:null,pos:L[Ce[0]],posiciones:Ce,dorsal:0,pais:de,media:_e,mediaAntes:_e,img:"cards/leyendas/"+I+".webp",sub:K[de],acc:ve.color,leyenda:!0,cinta:"LEYENDA",limitada:!1,clubes:(f[I]||[]).slice()})},ye=(I,se)=>I.club===se||!!I.clubes&&I.clubes.includes(se);l.forEach(I=>ue("futbol","futbol",I));let me=Je.length;c.forEach(I=>ue("futbol","premier",I));let Ee=Je.length;u.forEach(I=>ue("futbol","champions",I)),d.forEach(I=>ue("futbol","especiales",I)),S.forEach(I=>ue("futbol","champions",I)),v.forEach(I=>ue("futbol","champions",I)),A.forEach(I=>ue("futbol","champions",I)),b.forEach(I=>ue("futbol","champions",I)),T.forEach(I=>ue("futbol","champions",I)),h.forEach(I=>ue("futbol","especiales",I)),M.forEach(Q),m.forEach(I=>ue("futbol","champions",I)),y.forEach(I=>ue("futbol","champions",I)),p.forEach(I=>ue("futbol","especiales",I)),g.forEach(I=>ue("futbol","especiales",I));let Be=Je.length,F=Object.fromEntries(ie.map(I=>[I.key,Je.filter(se=>se.col===I.key)])),tt=(I,se=t.map(Ce=>Ce.w),de=null,_e=Ce=>Ce.peso,we=Ce=>Ce.tier,Ae=z,ve=_e)=>{let Ce=t.map((it,pt)=>I.filter(Tt=>we(Tt)===pt));Ce.tierDe=we,Ce.bandas=Ae,Ce.pesoDe=_e,Ce.pesoRerollDe=ve,Ce.uniforme=I.every(it=>_e(it)===1),Ce.peso=Ce.map(it=>it.reduce((pt,Tt)=>pt+_e(Tt),0)),Ce.tope=Ce.reduce((it,pt,Tt)=>pt.length?Tt:it,0),Ce.w=se,Ce.ultima=de;let je=null;return Object.defineProperty(Ce,"esperado",{get:()=>je||(je=Gr(se,de))}),Ce},nt=I=>I.pesoHoy||I.peso,D=I=>I.col!=="futbol"?I.peso:I.especial||I.leyenda?at.rara:at.comun,_=I=>I.tierAntes===void 0?I.tier:I.tierAntes,W={legado:tt(Je.slice(0,s)),profes:tt(F.profes),comp:tt(F.comp),futbol:tt(F.futbol,X.normal,null,nt,void 0,void 0,D),futbolplus:tt(F.futbol,X.plus,X.ultimaPlus,nt,void 0,void 0,D),futbol1:tt(Je.slice(pe,me),X.v1.futbol,null,void 0,_,q),premier1:tt(Je.slice(me,Ee),X.v1.premier,null,void 0,_,q)},B=W.profes,J=I=>{let se=String(I)[0];return se==="c"?"comp":se==="f"||se==="e"||se==="g"||se==="h"?"futbol":"profes"},Z=[{hasta:1793072603996,n:648},{hasta:17932024e5,n:813},{hasta:1793222209477,n:833},{hasta:1793237965743,n:1110},{hasta:1793245215690,n:1111},{hasta:1793247961952,n:1154,hoy:!0},{hasta:1793276830094,n:1207,actual:!0},{hasta:1794354176036,n:1208,actual:!0}],re=Z.find(I=>I.hoy).hasta,$=(I,se)=>se<re?_(I):I.tier,le={};function Te(I,se){let de=Z.find(we=>se<we.hasta);if(!de)return I?W.futbolplus:W.futbol;let _e=(I?"h":"g")+de.n+(de.actual?"a":"");return de.actual?le[_e]||(le[_e]=tt(F.futbol.filter(we=>we.n<de.n),I?X.plus:X.normal,I?X.ultimaPlus:null,nt,void 0,void 0,D)):le[_e]||(le[_e]=tt(F.futbol.filter(we=>we.n<de.n),I?X.plus:X.normal,I?X.ultimaPlus:null,de.hoy?nt:void 0,_,q))}let Ge=(I,se=1/0)=>{let de=String(I)[0];return de==="c"?W.comp:de==="f"?W.futbol1:de==="e"?W.premier1:de==="g"?Te(!1,se):de==="h"?Te(!0,se):de==="p"?W.profes:W.legado},Ie=I=>{let se=String(I)[0];return se==="c"?"comp":se==="h"?"futbolplus":se==="f"||se==="e"||se==="g"?"futbol":"profes"},Fe=I=>I.sub,qe=I=>I.acc,Qe=[2,5,13,40,100,170,260,220,110,80],lt=["","POOR","GOOD","VERY GOOD","VG-EX","EXCELLENT","EX-MT","NEAR MINT","NM-MT","MINT","GEM MINT"],H=I=>I>=10?"#ffd23d":I>=9?"#dfe7ff":I>=7?"#5cc8ff":I>=5?"#8fe36f":I>=3?"#ff9a3d":"#ff4d5e",Re={promo:50,normal:80,gradua:100,promoHasta:17911692e5},he=(I,se=1)=>(I<Re.promoHasta?Re.promo:Re.normal)*se,De=200,Me=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298],ce=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];function Pe(I){let se=new TextEncoder().encode(String(I)),de=se.length+9+63>>6<<6,_e=new Uint8Array(de);_e.set(se),_e[se.length]=128;let we=new DataView(_e.buffer);we.setUint32(de-8,Math.floor(se.length/536870912)),we.setUint32(de-4,se.length*8>>>0);let Ae=ce.slice(),ve=new Int32Array(64),Ce=(je,it)=>je>>>it|je<<32-it;for(let je=0;je<de;je+=64){for(let It=0;It<16;It++)ve[It]=we.getInt32(je+It*4);for(let It=16;It<64;It++){let An=ve[It-15],Oi=ve[It-2];ve[It]=ve[It-16]+(Ce(An,7)^Ce(An,18)^An>>>3)+ve[It-7]+(Ce(Oi,17)^Ce(Oi,19)^Oi>>>10)|0}let[it,pt,Tt,Qt,st,Ct,on,bt]=Ae;for(let It=0;It<64;It++){let An=bt+(Ce(st,6)^Ce(st,11)^Ce(st,25))+(st&Ct^~st&on)+Me[It]+ve[It]|0,Oi=(Ce(it,2)^Ce(it,13)^Ce(it,22))+(it&pt^it&Tt^pt&Tt)|0;bt=on,on=Ct,Ct=st,st=Qt+An|0,Qt=Tt,Tt=pt,pt=it,it=An+Oi|0}Ae[0]=Ae[0]+it|0,Ae[1]=Ae[1]+pt|0,Ae[2]=Ae[2]+Tt|0,Ae[3]=Ae[3]+Qt|0,Ae[4]=Ae[4]+st|0,Ae[5]=Ae[5]+Ct|0,Ae[6]=Ae[6]+on|0,Ae[7]=Ae[7]+bt|0}return Ae.map(je=>je>>>0)}function Ue(I){let[se,de,_e,we]=I;se|de|_e|we||(se=1);let Ae=()=>{let Ce=Math.imul(Math.imul(de,5)<<7|Math.imul(de,5)>>>25,9)>>>0,je=de<<9;return _e^=se,we^=de,de^=_e,se^=we,_e^=je,we=we<<11|we>>>21,Ce};return{u32:Ae,entero:Ce=>Math.floor(Ae()*Ce/4294967296)}}function ht(I,se){let de=I.entero(se.reduce((_e,we)=>_e+we,0));for(let _e=0;_e<se.length;_e++)if(de-=se[_e],de<0)return _e;return se.length-1}let At=(I,se,de,_e=we=>we.peso)=>de?se[I.entero(se.length)]:se[ht(I,se.map(_e))],jt=new Map;function fn(I,se,de){let _e=I+"|"+se+"|"+de;if(jt.has(_e))return jt.get(_e);let we=Pe("prodrop:"+_e),Ae=Ue(we.slice(0,4)),ve=Ae.entero(1e4)<De,Ce=Ge(se,de),je=new Set,it=[],pt=!1;for(let Qt=0;Qt<5;Qt++){let st;ve?st=pt?2:2+ht(Ae,[Ce.w[2],Ce.w[3]]):st=Qt===4?Ce.ultima?2+ht(Ae,Ce.ultima):1+ht(Ae,Ce.w.slice(1)):ht(Ae,Ce.w),st===3&&(pt=!0),st=Math.min(st,Ce.tope);let Ct=Ce[st].filter(bt=>!je.has(bt.n));for(let bt=1;!Ct.length&&bt<t.length;bt++)Ct=(Ce[st+bt]||[]).filter(It=>!je.has(It.n)),!Ct.length&&st-bt>=0&&(Ct=Ce[st-bt].filter(It=>!je.has(It.n)));let on=At(Ae,Ct,Ce.uniforme,Ce.pesoDe);je.add(on.n),it.push({id:on.n,g:1+ht(Ae,Qe),w:Ae.u32()&2147483647|1})}it.sort((Qt,st)=>Ce.tierDe(Je[Qt.id])-Ce.tierDe(Je[st.id]));let Tt={dios:ve,cartas:it,col:J(se)};return jt.set(_e,Tt),jt.size>2e4&&jt.delete(jt.keys().next().value),Tt}function Gr(I,se){let de=I||t.map(pt=>pt.w),_e=1e4,we=de[1]+de[2]+de[3],Ae=se?[0,0,se[0]/(se[0]+se[1]),se[1]/(se[0]+se[1])]:de.map((pt,Tt)=>Tt?pt/we:0),ve=de.map((pt,Tt)=>4*pt/_e+Ae[Tt]),Ce=1-Math.pow(de[2]/(de[2]+de[3]),5),je=[0,0,5-Ce,Ce],it=De/1e4;return ve.map((pt,Tt)=>(1-it)*pt+it*je[Tt])}let pc=Gr(),gs=I=>Qe.slice(Math.max(1,I)-1).reduce((se,de)=>se+de,0)/1e3;function xs(I,se){let de=Je[I],_e=gs(se),we=W[de.col].esperado,Ae=0;for(let it=de.tier;it<t.length;it++)Ae+=we[it];Ae*=_e;let ve=W[de.col],je=we.slice(de.tier,de.tier===ve.tope?t.length:de.tier+1).reduce((it,pt)=>it+pt,0)*ve.pesoDe(de)/ve.peso[de.tier]*_e;return{porCarta:Ae/5,porSobre:Ae,exacta:je,nota:_e}}let mc=De/1e4,Ui={n:10,nLeg:5,bono:1,sigma:1.3},vs=[1e6,997046,988235,973724,953766,928705,898967,865048,827498,786907,743893,699081,653093,606531,559965,513924,468886,425271,383437,343679,306226,271245,238842,209069,181928,157377,135335,115694,98320,83062,69758,58239,48336,39879,32709,26669,21616,17417,13951,11109,8794,6920,5413,4209,3254,2501,1911,1451,1095,822,613,455,335,246,179,130,93,67,48,34,24,17,12,8,5,4,3,2,1,1,1];function Xn(I){let se=I.reduce((we,Ae)=>we+(Ae|0),0),de=Math.round(se*10/Math.max(1,I.length))+Ui.bono*10,_e=[];for(let we=1;we<=10;we++)_e.push(vs[Math.abs(10*we-de)]||0);return _e.some(Boolean)||(_e[de>=55?9:0]=1),_e}function _s(I){let se=Xn(I),de=se.reduce((we,Ae)=>we+Ae,0),_e=se.map(we=>we/de);return{prob:_e,media:_e.reduce((we,Ae,ve)=>we+Ae*(ve+1),0),centro:I.reduce((we,Ae)=>we+Ae,0)/I.length+Ui.bono}}let _a=[[9200,750,50],[9600,400],[1e4]],ys=17909604e5;function ya(I,se,de){return se<ys?1:1+ht(Ue(Pe("prodrop-salto:"+I).slice(0,4)),_a[de])}function Vr(I,se=3){let de=[0,0,0,0],_e=_a[I],we=_e.reduce((Ae,ve)=>Ae+ve,0);return _e.forEach((Ae,ve)=>{de[Math.min(se,I+1+ve)]+=Ae/we}),de}let aa=1794413553439,Ms=I=>!!(I.especial||I.leyenda),Hr=I=>I>=3?Ui.nLeg:Ui.n,gc=(I,se)=>se>=0&&(se<3||se===3&&I==="futbol");function Wr(I,se,de,_e=1/0){if(se>=3)return I[3].filter(Ms);let we=I[de];if(de===3&&_e>=aa){let Ae=we.filter(ve=>!Ms(ve));if(Ae.length)return Ae}return we}let bs=new Map;function xc(I,se,de,_e,we){let Ae=I+"|"+se+"|"+de+"|"+_e+"|"+we.join(",");if(bs.has(Ae))return bs.get(Ae);let ve=Ue(Pe("prodrop-reroll:"+Ae).slice(0,4)),Ce=Ge(se,de),je=_e>=3?3:Math.min(Ce.tope,_e+ya(Ae,de,_e)),it=Wr(Ce,_e,je,de),Tt={id:At(ve,it,_e>=3||Ce.uniforme,Ce.pesoRerollDe).n,g:1+ht(ve,Xn(we)),w:ve.u32()&2147483647|1};return bs.set(Ae,Tt),Tt}let Ma=[{pos:"POR",fila:0},{pos:"LI",fila:1},{pos:"DFC",fila:1},{pos:"DFC",fila:1},{pos:"LD",fila:1},{pos:"MC",fila:2},{pos:"MC",fila:2},{pos:"MC",fila:2},{pos:"EI",fila:3},{pos:"DC",fila:3},{pos:"ED",fila:3}],w=(I,...se)=>se.map(de=>({pos:de,fila:I})),G=w(0,"POR"),ae=w(1,"LI","DFC","DFC","LD"),te=w(1,"DFC","DFC","DFC"),ne=w(1,"LI","DFC","DFC","DFC","LD"),Oe={433:Ma,442:[...G,...ae,...w(2,"MI","MC","MC","MD"),...w(3,"DC","DC")],4231:[...G,...ae,...w(2,"MC","MC"),...w(3,"EI","MC","ED"),...w(4,"DC")],451:[...G,...ae,...w(2,"MI","MC","MC","MC","MD"),...w(3,"DC")],4141:[...G,...ae,...w(2,"MC"),...w(3,"MI","MC","MC","MD"),...w(4,"DC")],424:[...G,...ae,...w(2,"MC","MC"),...w(3,"EI","DC","DC","ED")],352:[...G,...te,...w(2,"MI","MC","MC","MC","MD"),...w(3,"DC","DC")],343:[...G,...te,...w(2,"MI","MC","MC","MD"),...w(3,"EI","DC","ED")],532:[...G,...ne,...w(2,"MC","MC","MC"),...w(3,"DC","DC")],541:[...G,...ne,...w(2,"MI","MC","MC","MD"),...w(3,"DC")]},He=["433","442","4231","451","4141","424","352","343","532","541"],ze=I=>String(I in Oe?I:"433").split("").join("-"),We=I=>Oe[I]||Ma,Ze=I=>I in Oe?String(I):"433";function ft(I,se,de){let _e=[],we=Object.entries(se||{}).filter(([,Ae])=>Ae&&Number.isFinite(Ae.at)).sort((Ae,ve)=>Ae[1].at-ve[1].at||(Ae[0]<ve[0]?-1:1));for(let[Ae,ve]of we){let Ce=fn(I,Ae,ve.at),je=de&&de[Ae]||{};Ce.cartas.forEach((it,pt)=>_e.push({k:Ae,i:pt,at:ve.at,id:it.id,g:it.g,w:it.w,gr:!!je[pt],dios:Ce.dios}))}return _e}return{PEOPLE:n,SHINY:e,TIERS:t,VARIANTS:i,FOLDER:a,CARDS:Je,TOTAL:Be,POR_TIER:B,LEGADO:s,COMPONENTES:r,TEMAS:o,FUTBOLISTAS:l,PREMIER:c,CHAMPIONS:u,ESPECIALES:d,ESPECIALES2:h,ESPECIALES3:p,ESPECIALES4:g,LEYENDAS:M,CLUBES_LEYENDA:f,juegaEn:ye,PESO_HOY:Xe,PESO_REROLL_FUTBOL:at,ATLETICO:m,MILAN:y,MEDIAS27:C,BANDAS_V0:q,CORTE_TIERS:re,tierEn:$,BAYERN:S,CHILE:v,ARGENTINA:A,MLS:b,ARABIA:T,MEDIAS:E,POSICIONES:N,POS_LINEA:L,PUESTO:k,PEN_AJUSTE:Y,ajuste:V,esFutbol:be,CLUBES:x,FORMACION:Ma,FORMACIONES:Oe,LISTA_FORMACIONES:He,formacionDe:We,claveFormacion:Ze,nombreFormacion:ze,COLECCIONES:ie,COL:et,POR_COL:F,POOL:W,SOBRES:Se,SOBRE:Ye,coleccionDe:J,poolDe:Ge,sobreDe:Ie,AMPLIACIONES:Z,GRADE_W:Qe,GRADE_WORD:lt,PRECIO:Re,DIOS:De,ESPERADO:pc,BANDAS:z,tierDeMedia:ee,PESOS_FUTBOL:X,subtitulo:Fe,acento:qe,colorNota:H,precioSobre:he,sha256:Pe,generador:Ue,sobre:fn,probabilidad:xs,notaOMas:gs,pDios:mc,coleccion:ft,gasto:(I,se)=>{let de=0;for(let _e of Object.values(I||{}))de+=_e&&+_e.p||0;for(let _e of Object.values(se||{}))for(let we of Object.values(_e||{}))de+=we&&+we.p||0;return de},REROLL:Ui,PESO_REROLL:vs,pesosReroll:Xn,distribucionReroll:_s,reroll:xc,REROLL_V2:aa,rerollN:Hr,rerollable:gc,posiblesReroll:Wr,SALTO_W:_a,SALTOS_DESDE:ys,probSalida:Vr}})});var Wu=0,sh=1,Xu=2;var da=1,qu=2,as=3,Zi=0,Zt=1,Ot=2,Gn=0,ss=1,Kt=2,rh=3,oh=4,ju=5;var fa=100,Yu=101,Ju=102,Zu=103,Ku=104,$u=200,Qu=201,ed=202,td=203,lh=204,ch=205,nd=206,id=207,ad=208,sd=209,rd=210,od=211,ld=212,cd=213,hd=214,Mo=0,bo=1,So=2,Ga=3,Eo=4,wo=5,Ao=6,To=7,hh=0,ud=1,dd=2,ti=0,gr=1,xr=2,vr=3,pa=4,_r=5,yr=6,Mr=7;var uh=300,Ki=301,ma=302,el=303,tl=304,br=306,Va=1e3,li=1001,Co=1002,hn=1003,fd=1004;var Sr=1005;var dn=1006,nl=1007;var $i=1008;var En=1009,dh=1010,fh=1011,rs=1012,il=1013,ni=1014,Vn=1015,nn=1016,al=1017,sl=1018,os=1020,ph=35902,mh=35899,gh=1021,xh=1022,Hn=1023,hi=1026,Qi=1027,rl=1028,ol=1029,ea=1030,ll=1031;var cl=1033,Er=33776,wr=33777,Ar=33778,Tr=33779,hl=35840,ul=35841,dl=35842,fl=35843,pl=36196,ml=37492,gl=37496,xl=37488,vl=37489,Cr=37490,_l=37491,yl=37808,Ml=37809,bl=37810,Sl=37811,El=37812,wl=37813,Al=37814,Tl=37815,Cl=37816,Dl=37817,Rl=37818,Pl=37819,Il=37820,Ll=37821,Fl=36492,Nl=36494,Ul=36495,Ol=36283,Bl=36284,Dr=36285,zl=36286;var Ns=2300,Do=2301,_o=2302,Xc=2303,qc=2400,jc=2401,Yc=2402;var pd=3200;var kl=0,md=1,Di="",gn="srgb",Us="srgb-linear",Os="linear",Pt="srgb";var yo=7680;var gd=519,xd=512,vd=513,_d=514,Gl=515,yd=516,Md=517,Vl=518,bd=519,vh=35044,_h=35048;var yh="300 es",Zn=2e3,Ha=2001;function Gf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Vf(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Bs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Sd(){let n=Bs("canvas");return n.style.display="block",n}var cu={},Wa=null;function zs(...n){let e="THREE."+n.shift();Wa?Wa("log",e,...n):console.log(e,...n)}function Ed(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function ot(...n){n=Ed(n);let e="THREE."+n.shift();if(Wa)Wa("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function rt(...n){n=Ed(n);let e="THREE."+n.shift();if(Wa)Wa("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function ca(...n){let e=n.join(" ");e in cu||(cu[e]=!0,ot(...n))}function wd(n,e,t){return new Promise(function(i,a){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:a();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}var Ad={[Mo]:bo,[So]:Ao,[Eo]:To,[Ga]:wo,[bo]:Mo,[Ao]:So,[To]:Eo,[wo]:Ga},ui=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let a=i[e];if(a!==void 0){let s=a.indexOf(t);s!==-1&&a.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let a=i.slice(0);for(let s=0,r=a.length;s<r;s++)a[s].call(this,e);e.target=null}}},pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var vc=Math.PI/180,ks=180/Math.PI;function Ei(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(pn[n&255]+pn[n>>8&255]+pn[n>>16&255]+pn[n>>24&255]+"-"+pn[e&255]+pn[e>>8&255]+"-"+pn[e>>16&15|64]+pn[e>>24&255]+"-"+pn[t&63|128]+pn[t>>8&255]+"-"+pn[t>>16&255]+pn[t>>24&255]+pn[i&255]+pn[i>>8&255]+pn[i>>16&255]+pn[i>>24&255]).toLowerCase()}function _t(n,e,t){return Math.max(e,Math.min(t,n))}function Hf(n,e){return(n%e+e)%e}function _c(n,e,t){return(1-t)*n+t*e}function oi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:case Uint8ClampedArray:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Nt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Ah=class Ah{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,a=e.elements;return this.x=a[0]*t+a[3]*i+a[6],this.y=a[1]*t+a[4]*i+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=_t(this.x,e.x,t.x),this.y=_t(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=_t(this.x,e,t),this.y=_t(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(_t(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(_t(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),a=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*i-r*a+e.x,this.y=s*a+r*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Ah.prototype.isVector2=!0;var xe=Ah,kn=class{constructor(e=0,t=0,i=0,a=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=a}static slerpFlat(e,t,i,a,s,r,o){let l=i[a+0],c=i[a+1],u=i[a+2],d=i[a+3],h=s[r+0],p=s[r+1],g=s[r+2],M=s[r+3];if(d!==M||l!==h||c!==p||u!==g){let f=l*h+c*p+u*g+d*M;f<0&&(h=-h,p=-p,g=-g,M=-M,f=-f);let m=1-o;if(f<.9995){let y=Math.acos(f),S=Math.sin(y);m=Math.sin(m*y)/S,o=Math.sin(o*y)/S,l=l*m+h*o,c=c*m+p*o,u=u*m+g*o,d=d*m+M*o}else{l=l*m+h*o,c=c*m+p*o,u=u*m+g*o,d=d*m+M*o;let y=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=y,c*=y,u*=y,d*=y}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,a,s,r){let o=i[a],l=i[a+1],c=i[a+2],u=i[a+3],d=s[r],h=s[r+1],p=s[r+2],g=s[r+3];return e[t]=o*g+u*d+l*p-c*h,e[t+1]=l*g+u*h+c*d-o*p,e[t+2]=c*g+u*p+o*h-l*d,e[t+3]=u*g-o*d-l*h-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,a){return this._x=e,this._y=t,this._z=i,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,a=e._y,s=e._z,r=e._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(a/2),d=o(s/2),h=l(i/2),p=l(a/2),g=l(s/2);switch(r){case"XYZ":this._x=h*u*d+c*p*g,this._y=c*p*d-h*u*g,this._z=c*u*g+h*p*d,this._w=c*u*d-h*p*g;break;case"YXZ":this._x=h*u*d+c*p*g,this._y=c*p*d-h*u*g,this._z=c*u*g-h*p*d,this._w=c*u*d+h*p*g;break;case"ZXY":this._x=h*u*d-c*p*g,this._y=c*p*d+h*u*g,this._z=c*u*g+h*p*d,this._w=c*u*d-h*p*g;break;case"ZYX":this._x=h*u*d-c*p*g,this._y=c*p*d+h*u*g,this._z=c*u*g-h*p*d,this._w=c*u*d+h*p*g;break;case"YZX":this._x=h*u*d+c*p*g,this._y=c*p*d+h*u*g,this._z=c*u*g-h*p*d,this._w=c*u*d-h*p*g;break;case"XZY":this._x=h*u*d-c*p*g,this._y=c*p*d-h*u*g,this._z=c*u*g+h*p*d,this._w=c*u*d+h*p*g;break;default:ot("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,a=Math.sin(i);return this._x=e.x*a,this._y=e.y*a,this._z=e.z*a,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],a=t[4],s=t[8],r=t[1],o=t[5],l=t[9],c=t[2],u=t[6],d=t[10],h=i+o+d;if(h>0){let p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(u-l)*p,this._y=(s-c)*p,this._z=(r-a)*p}else if(i>o&&i>d){let p=2*Math.sqrt(1+i-o-d);this._w=(u-l)/p,this._x=.25*p,this._y=(a+r)/p,this._z=(s+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-i-d);this._w=(s-c)/p,this._x=(a+r)/p,this._y=.25*p,this._z=(l+u)/p}else{let p=2*Math.sqrt(1+d-i-o);this._w=(r-a)/p,this._x=(s+c)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(_t(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let a=Math.min(1,t/i);return this.slerp(e,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,a=e._y,s=e._z,r=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+r*o+a*c-s*l,this._y=a*u+r*l+s*o-i*c,this._z=s*u+r*c+i*l-a*o,this._w=r*u-i*o-a*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,a=e._y,s=e._z,r=e._w,o=this.dot(e);o<0&&(i=-i,a=-a,s=-s,r=-r,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+i*t,this._y=this._y*l+a*t,this._z=this._z*l+s*t,this._w=this._w*l+r*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+a*t,this._z=this._z*l+s*t,this._w=this._w*l+r*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),a=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(a*Math.sin(e),a*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Th=class Th{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(hu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(hu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*a,this.y=s[1]*t+s[4]*i+s[7]*a,this.z=s[2]*t+s[5]*i+s[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,a=this.z,s=e.elements,r=1/(s[3]*t+s[7]*i+s[11]*a+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*a+s[12])*r,this.y=(s[1]*t+s[5]*i+s[9]*a+s[13])*r,this.z=(s[2]*t+s[6]*i+s[10]*a+s[14])*r,this}applyQuaternion(e){let t=this.x,i=this.y,a=this.z,s=e.x,r=e.y,o=e.z,l=e.w,c=2*(r*a-o*i),u=2*(o*t-s*a),d=2*(s*i-r*t);return this.x=t+l*c+r*d-o*u,this.y=i+l*u+o*c-s*d,this.z=a+l*d+s*u-r*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*a,this.y=s[1]*t+s[5]*i+s[9]*a,this.z=s[2]*t+s[6]*i+s[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=_t(this.x,e.x,t.x),this.y=_t(this.y,e.y,t.y),this.z=_t(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=_t(this.x,e,t),this.y=_t(this.y,e,t),this.z=_t(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(_t(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,a=e.y,s=e.z,r=t.x,o=t.y,l=t.z;return this.x=a*l-s*o,this.y=s*r-i*l,this.z=i*o-a*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return yc.copy(this).projectOnVector(e),this.sub(yc)}reflect(e){return this.sub(yc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(_t(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,a=this.z-e.z;return t*t+i*i+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let a=Math.sin(t)*e;return this.x=a*Math.sin(i),this.y=Math.cos(t)*e,this.z=a*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=a,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Th.prototype.isVector3=!0;var O=Th,yc=new O,hu=new kn,Ch=class Ch{constructor(e,t,i,a,s,r,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,l,c)}set(e,t,i,a,s,r,o,l,c){let u=this.elements;return u[0]=e,u[1]=a,u[2]=o,u[3]=t,u[4]=s,u[5]=l,u[6]=i,u[7]=r,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[3],l=i[6],c=i[1],u=i[4],d=i[7],h=i[2],p=i[5],g=i[8],M=a[0],f=a[3],m=a[6],y=a[1],S=a[4],v=a[7],A=a[2],b=a[5],T=a[8];return s[0]=r*M+o*y+l*A,s[3]=r*f+o*S+l*b,s[6]=r*m+o*v+l*T,s[1]=c*M+u*y+d*A,s[4]=c*f+u*S+d*b,s[7]=c*m+u*v+d*T,s[2]=h*M+p*y+g*A,s[5]=h*f+p*S+g*b,s[8]=h*m+p*v+g*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*r*u-t*o*c-i*s*u+i*o*l+a*s*c-a*r*l}invert(){let e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=u*r-o*c,h=o*l-u*s,p=c*s-r*l,g=t*d+i*h+a*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/g;return e[0]=d*M,e[1]=(a*c-u*i)*M,e[2]=(o*i-a*r)*M,e[3]=h*M,e[4]=(u*t-a*l)*M,e[5]=(a*s-o*t)*M,e[6]=p*M,e[7]=(i*l-c*t)*M,e[8]=(r*t-i*s)*M,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,a,s,r,o){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*r+c*o)+r+e,-a*c,a*l,-a*(-c*r+l*o)+o+t,0,0,1),this}scale(e,t){return ca("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Mc.makeScale(e,t)),this}rotate(e){return ca("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Mc.makeRotation(-e)),this}translate(e,t){return ca("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Mc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let a=0;a<9;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Ch.prototype.isMatrix3=!0;var ct=Ch,Mc=new ct,uu=new ct().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),du=new ct().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Wf(){let n={enabled:!0,workingColorSpace:Us,spaces:{},convert:function(a,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===Pt&&(a.r=wi(a.r),a.g=wi(a.g),a.b=wi(a.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(a.applyMatrix3(this.spaces[s].toXYZ),a.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Pt&&(a.r=ka(a.r),a.g=ka(a.g),a.b=ka(a.b))),a},workingToColorSpace:function(a,s){return this.convert(a,this.workingColorSpace,s)},colorSpaceToWorking:function(a,s){return this.convert(a,s,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===Di?Os:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,s=this.workingColorSpace){return a.fromArray(this.spaces[s].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,s,r){return a.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,s){return ca("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(a,s)},toWorkingColorSpace:function(a,s){return ca("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(a,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Us]:{primaries:e,whitePoint:i,transfer:Os,toXYZ:uu,fromXYZ:du,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:e,whitePoint:i,transfer:Pt,toXYZ:uu,fromXYZ:du,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),n}var St=Wf();function wi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ka(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ba,Ro=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ba===void 0&&(ba=Bs("canvas")),ba.width=e.width,ba.height=e.height;let a=ba.getContext("2d");e instanceof ImageData?a.putImageData(e,0,0):a.drawImage(e,0,0,e.width,e.height),i=ba}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Bs("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let a=i.getImageData(0,0,e.width,e.height),s=a.data;for(let r=0;r<s.length;r++)s[r]=wi(s[r]/255)*255;return i.putImageData(a,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(wi(t[i]/255)*255):t[i]=wi(t[i]);return{data:t,width:e.width,height:e.height}}else return ot("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Xf=0,Xa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Xf++}),this.uuid=Ei(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},a=this.data;if(a!==null){let s;if(Array.isArray(a)){s=[];for(let r=0,o=a.length;r<o;r++)a[r].isDataTexture?s.push(bc(a[r].image)):s.push(bc(a[r]))}else s=bc(a);i.url=s}return t||(e.images[this.uuid]=i),i}};function bc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ro.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ot("Texture: Unable to serialize Texture."),{})}var qf=0,Sc=new O,Mn=class n extends ui{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=li,a=li,s=dn,r=$i,o=Hn,l=En,c=n.DEFAULT_ANISOTROPY,u=Di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:qf++}),this.uuid=Ei(),this.name="",this.source=new Xa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new xe(0,0),this.repeat=new xe(1,1),this.center=new xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ct,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Sc).x}get height(){return this.source.getSize(Sc).y}get depth(){return this.source.getSize(Sc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){ot(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let a=this[t];if(a===void 0){ot(`Texture.setValues(): property '${t}' does not exist.`);continue}a&&i&&a.isVector2&&i.isVector2||a&&i&&a.isVector3&&i.isVector3||a&&i&&a.isMatrix3&&i.isMatrix3?a.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==uh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Va:e.x=e.x-Math.floor(e.x);break;case li:e.x=e.x<0?0:1;break;case Co:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Va:e.y=e.y-Math.floor(e.y);break;case li:e.y=e.y<0?0:1;break;case Co:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Mn.DEFAULT_IMAGE=null;Mn.DEFAULT_MAPPING=uh;Mn.DEFAULT_ANISOTROPY=1;var Dh=class Dh{constructor(e=0,t=0,i=0,a=1){this.x=e,this.y=t,this.z=i,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,a){return this.x=e,this.y=t,this.z=i,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,a=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*a+r[12]*s,this.y=r[1]*t+r[5]*i+r[9]*a+r[13]*s,this.z=r[2]*t+r[6]*i+r[10]*a+r[14]*s,this.w=r[3]*t+r[7]*i+r[11]*a+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,a,s,l=e.elements,c=l[0],u=l[4],d=l[8],h=l[1],p=l[5],g=l[9],M=l[2],f=l[6],m=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-M)<.01&&Math.abs(g-f)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+M)<.1&&Math.abs(g+f)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(c+1)/2,v=(p+1)/2,A=(m+1)/2,b=(u+h)/4,T=(d+M)/4,x=(g+f)/4;return S>v&&S>A?S<.01?(i=0,a=.707106781,s=.707106781):(i=Math.sqrt(S),a=b/i,s=T/i):v>A?v<.01?(i=.707106781,a=0,s=.707106781):(a=Math.sqrt(v),i=b/a,s=x/a):A<.01?(i=.707106781,a=.707106781,s=0):(s=Math.sqrt(A),i=T/s,a=x/s),this.set(i,a,s,t),this}let y=Math.sqrt((f-g)*(f-g)+(d-M)*(d-M)+(h-u)*(h-u));return Math.abs(y)<.001&&(y=1),this.x=(f-g)/y,this.y=(d-M)/y,this.z=(h-u)/y,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=_t(this.x,e.x,t.x),this.y=_t(this.y,e.y,t.y),this.z=_t(this.z,e.z,t.z),this.w=_t(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=_t(this.x,e,t),this.y=_t(this.y,e,t),this.z=_t(this.z,e,t),this.w=_t(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(_t(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Dh.prototype.isVector4=!0;var Ht=Dh,Po=class extends ui{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:dn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Ht(0,0,e,t),this.scissorTest=!1,this.viewport=new Ht(0,0,e,t),this.textures=[];let a={width:e,height:t,depth:i.depth},s=new Mn(a),r=i.count;for(let o=0;o<r;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:dn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let a=0,s=this.textures.length;a<s;a++)this.textures[a].image.width=e,this.textures[a].image.height=t,this.textures[a].image.depth=i,this.textures[a].isData3DTexture!==!0&&(this.textures[a].isArrayTexture=this.textures[a].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let a=Object.assign({},e.textures[t].image);this.textures[t].source=new Xa(a)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},qt=class extends Po{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Gs=class extends Mn{constructor(e=null,t=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=hn,this.minFilter=hn,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Io=class extends Mn{constructor(e=null,t=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=hn,this.minFilter=hn,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Qo=class Qo{constructor(e,t,i,a,s,r,o,l,c,u,d,h,p,g,M,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,l,c,u,d,h,p,g,M,f)}set(e,t,i,a,s,r,o,l,c,u,d,h,p,g,M,f){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=a,m[1]=s,m[5]=r,m[9]=o,m[13]=l,m[2]=c,m[6]=u,m[10]=d,m[14]=h,m[3]=p,m[7]=g,m[11]=M,m[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qo().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,a=1/Sa.setFromMatrixColumn(e,0).length(),s=1/Sa.setFromMatrixColumn(e,1).length(),r=1/Sa.setFromMatrixColumn(e,2).length();return t[0]=i[0]*a,t[1]=i[1]*a,t[2]=i[2]*a,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*r,t[9]=i[9]*r,t[10]=i[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,a=e.y,s=e.z,r=Math.cos(i),o=Math.sin(i),l=Math.cos(a),c=Math.sin(a),u=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let h=r*u,p=r*d,g=o*u,M=o*d;t[0]=l*u,t[4]=-l*d,t[8]=c,t[1]=p+g*c,t[5]=h-M*c,t[9]=-o*l,t[2]=M-h*c,t[6]=g+p*c,t[10]=r*l}else if(e.order==="YXZ"){let h=l*u,p=l*d,g=c*u,M=c*d;t[0]=h+M*o,t[4]=g*o-p,t[8]=r*c,t[1]=r*d,t[5]=r*u,t[9]=-o,t[2]=p*o-g,t[6]=M+h*o,t[10]=r*l}else if(e.order==="ZXY"){let h=l*u,p=l*d,g=c*u,M=c*d;t[0]=h-M*o,t[4]=-r*d,t[8]=g+p*o,t[1]=p+g*o,t[5]=r*u,t[9]=M-h*o,t[2]=-r*c,t[6]=o,t[10]=r*l}else if(e.order==="ZYX"){let h=r*u,p=r*d,g=o*u,M=o*d;t[0]=l*u,t[4]=g*c-p,t[8]=h*c+M,t[1]=l*d,t[5]=M*c+h,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=r*l}else if(e.order==="YZX"){let h=r*l,p=r*c,g=o*l,M=o*c;t[0]=l*u,t[4]=M-h*d,t[8]=g*d+p,t[1]=d,t[5]=r*u,t[9]=-o*u,t[2]=-c*u,t[6]=p*d+g,t[10]=h-M*d}else if(e.order==="XZY"){let h=r*l,p=r*c,g=o*l,M=o*c;t[0]=l*u,t[4]=-d,t[8]=c*u,t[1]=h*d+M,t[5]=r*u,t[9]=p*d-g,t[2]=g*d-p,t[6]=o*u,t[10]=M*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(jf,e,Yf)}lookAt(e,t,i){let a=this.elements;return Tn.subVectors(e,t),Tn.lengthSq()===0&&(Tn.z=1),Tn.normalize(),Bi.crossVectors(i,Tn),Bi.lengthSq()===0&&(Math.abs(i.z)===1?Tn.x+=1e-4:Tn.z+=1e-4,Tn.normalize(),Bi.crossVectors(i,Tn)),Bi.normalize(),Xr.crossVectors(Tn,Bi),a[0]=Bi.x,a[4]=Xr.x,a[8]=Tn.x,a[1]=Bi.y,a[5]=Xr.y,a[9]=Tn.y,a[2]=Bi.z,a[6]=Xr.z,a[10]=Tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[4],l=i[8],c=i[12],u=i[1],d=i[5],h=i[9],p=i[13],g=i[2],M=i[6],f=i[10],m=i[14],y=i[3],S=i[7],v=i[11],A=i[15],b=a[0],T=a[4],x=a[8],E=a[12],C=a[1],R=a[5],N=a[9],L=a[13],P=a[2],k=a[6],Y=a[10],U=a[14],V=a[3],z=a[7],q=a[11],j=a[15];return s[0]=r*b+o*C+l*P+c*V,s[4]=r*T+o*R+l*k+c*z,s[8]=r*x+o*N+l*Y+c*q,s[12]=r*E+o*L+l*U+c*j,s[1]=u*b+d*C+h*P+p*V,s[5]=u*T+d*R+h*k+p*z,s[9]=u*x+d*N+h*Y+p*q,s[13]=u*E+d*L+h*U+p*j,s[2]=g*b+M*C+f*P+m*V,s[6]=g*T+M*R+f*k+m*z,s[10]=g*x+M*N+f*Y+m*q,s[14]=g*E+M*L+f*U+m*j,s[3]=y*b+S*C+v*P+A*V,s[7]=y*T+S*R+v*k+A*z,s[11]=y*x+S*N+v*Y+A*q,s[15]=y*E+S*L+v*U+A*j,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],a=e[8],s=e[12],r=e[1],o=e[5],l=e[9],c=e[13],u=e[2],d=e[6],h=e[10],p=e[14],g=e[3],M=e[7],f=e[11],m=e[15],y=l*p-c*h,S=o*p-c*d,v=o*h-l*d,A=r*p-c*u,b=r*h-l*u,T=r*d-o*u;return t*(M*y-f*S+m*v)-i*(g*y-f*A+m*b)+a*(g*S-M*A+m*T)-s*(g*v-M*b+f*T)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],a=e[8],s=e[1],r=e[5],o=e[9],l=e[2],c=e[6],u=e[10];return t*(r*u-o*c)-i*(s*u-o*l)+a*(s*c-r*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=t,a[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=e[9],h=e[10],p=e[11],g=e[12],M=e[13],f=e[14],m=e[15],y=t*o-i*r,S=t*l-a*r,v=t*c-s*r,A=i*l-a*o,b=i*c-s*o,T=a*c-s*l,x=u*M-d*g,E=u*f-h*g,C=u*m-p*g,R=d*f-h*M,N=d*m-p*M,L=h*m-p*f,P=y*L-S*N+v*R+A*C-b*E+T*x;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/P;return e[0]=(o*L-l*N+c*R)*k,e[1]=(a*N-i*L-s*R)*k,e[2]=(M*T-f*b+m*A)*k,e[3]=(h*b-d*T-p*A)*k,e[4]=(l*C-r*L-c*E)*k,e[5]=(t*L-a*C+s*E)*k,e[6]=(f*v-g*T-m*S)*k,e[7]=(u*T-h*v+p*S)*k,e[8]=(r*N-o*C+c*x)*k,e[9]=(i*C-t*N-s*x)*k,e[10]=(g*b-M*v+m*y)*k,e[11]=(d*v-u*b-p*y)*k,e[12]=(o*E-r*R-l*x)*k,e[13]=(t*R-i*E+a*x)*k,e[14]=(M*S-g*A-f*y)*k,e[15]=(u*A-d*S+h*y)*k,this}scale(e){let t=this.elements,i=e.x,a=e.y,s=e.z;return t[0]*=i,t[4]*=a,t[8]*=s,t[1]*=i,t[5]*=a,t[9]*=s,t[2]*=i,t[6]*=a,t[10]*=s,t[3]*=i,t[7]*=a,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,a))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),a=Math.sin(t),s=1-i,r=e.x,o=e.y,l=e.z,c=s*r,u=s*o;return this.set(c*r+i,c*o-a*l,c*l+a*o,0,c*o+a*l,u*o+i,u*l-a*r,0,c*l-a*o,u*l+a*r,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,a,s,r){return this.set(1,i,s,0,e,1,r,0,t,a,1,0,0,0,0,1),this}compose(e,t,i){let a=this.elements,s=t._x,r=t._y,o=t._z,l=t._w,c=s+s,u=r+r,d=o+o,h=s*c,p=s*u,g=s*d,M=r*u,f=r*d,m=o*d,y=l*c,S=l*u,v=l*d,A=i.x,b=i.y,T=i.z;return a[0]=(1-(M+m))*A,a[1]=(p+v)*A,a[2]=(g-S)*A,a[3]=0,a[4]=(p-v)*b,a[5]=(1-(h+m))*b,a[6]=(f+y)*b,a[7]=0,a[8]=(g+S)*T,a[9]=(f-y)*T,a[10]=(1-(h+M))*T,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,t,i){let a=this.elements;e.x=a[12],e.y=a[13],e.z=a[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let r=Sa.set(a[0],a[1],a[2]).length(),o=Sa.set(a[4],a[5],a[6]).length(),l=Sa.set(a[8],a[9],a[10]).length();s<0&&(r=-r),qn.copy(this);let c=1/r,u=1/o,d=1/l;return qn.elements[0]*=c,qn.elements[1]*=c,qn.elements[2]*=c,qn.elements[4]*=u,qn.elements[5]*=u,qn.elements[6]*=u,qn.elements[8]*=d,qn.elements[9]*=d,qn.elements[10]*=d,t.setFromRotationMatrix(qn),i.x=r,i.y=o,i.z=l,this}makePerspective(e,t,i,a,s,r,o=Zn,l=!1){let c=this.elements,u=2*s/(t-e),d=2*s/(i-a),h=(t+e)/(t-e),p=(i+a)/(i-a),g,M;if(l)g=s/(r-s),M=r*s/(r-s);else if(o===Zn)g=-(r+s)/(r-s),M=-2*r*s/(r-s);else if(o===Ha)g=-r/(r-s),M=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,a,s,r,o=Zn,l=!1){let c=this.elements,u=2/(t-e),d=2/(i-a),h=-(t+e)/(t-e),p=-(i+a)/(i-a),g,M;if(l)g=1/(r-s),M=r/(r-s);else if(o===Zn)g=-2/(r-s),M=-(r+s)/(r-s);else if(o===Ha)g=-1/(r-s),M=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let a=0;a<16;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Qo.prototype.isMatrix4=!0;var xt=Qo,Sa=new O,qn=new xt,jf=new O(0,0,0),Yf=new O(1,1,1),Bi=new O,Xr=new O,Tn=new O,fu=new xt,pu=new kn,Kn=class n{constructor(e=0,t=0,i=0,a=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,a=this._order){return this._x=e,this._y=t,this._z=i,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let a=e.elements,s=a[0],r=a[4],o=a[8],l=a[1],c=a[5],u=a[9],d=a[2],h=a[6],p=a[10];switch(t){case"XYZ":this._y=Math.asin(_t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-_t(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(_t(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-_t(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(_t(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-_t(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:ot("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return fu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fu,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pu.setFromEuler(this),this.setFromQuaternion(pu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Kn.DEFAULT_ORDER="XYZ";var qa=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Jf=0,mu=new O,Ea=new kn,vi=new xt,qr=new O,Ss=new O,Zf=new O,Kf=new kn,gu=new O(1,0,0),xu=new O(0,1,0),vu=new O(0,0,1),_u={type:"added"},$f={type:"removed"},wa={type:"childadded",child:null},Ec={type:"childremoved",child:null},Yt=class n extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=Ei(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new O,t=new Kn,i=new kn,a=new O(1,1,1);function s(){i.setFromEuler(t,!1)}function r(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new xt},normalMatrix:{value:new ct}}),this.matrix=new xt,this.matrixWorld=new xt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new qa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ea.setFromAxisAngle(e,t),this.quaternion.multiply(Ea),this}rotateOnWorldAxis(e,t){return Ea.setFromAxisAngle(e,t),this.quaternion.premultiply(Ea),this}rotateX(e){return this.rotateOnAxis(gu,e)}rotateY(e){return this.rotateOnAxis(xu,e)}rotateZ(e){return this.rotateOnAxis(vu,e)}translateOnAxis(e,t){return mu.copy(e).applyQuaternion(this.quaternion),this.position.add(mu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(gu,e)}translateY(e){return this.translateOnAxis(xu,e)}translateZ(e){return this.translateOnAxis(vu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(vi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?qr.copy(e):qr.set(e,t,i);let a=this.parent;this.updateWorldMatrix(!0,!1),Ss.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vi.lookAt(Ss,qr,this.up):vi.lookAt(qr,Ss,this.up),this.quaternion.setFromRotationMatrix(vi),a&&(vi.extractRotation(a.matrixWorld),Ea.setFromRotationMatrix(vi),this.quaternion.premultiply(Ea.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(rt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(_u),wa.child=e,this.dispatchEvent(wa),wa.child=null):rt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent($f),Ec.child=e,this.dispatchEvent(Ec),Ec.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),vi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),vi.multiply(e.parent.matrixWorld)),e.applyMatrix4(vi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(_u),wa.child=e,this.dispatchEvent(wa),wa.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,a=this.children.length;i<a;i++){let r=this.children[i].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let a=this.children;for(let s=0,r=a.length;s<r;s++)a[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,e,Zf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,Kf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,a=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*a,s[13]+=i-s[1]*t-s[5]*i-s[9]*a,s[14]+=a-s[2]*t-s[6]*i-s[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let a=this.parent;if(e===!0&&a!==null&&a.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let a={};a.uuid=this.uuid,a.type=this.type,a.name=this.name,a.castShadow=this.castShadow,a.receiveShadow=this.receiveShadow,a.visible=this.visible,a.frustumCulled=this.frustumCulled,a.renderOrder=this.renderOrder,a.static=this.static,a.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(o=>({...o})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(e),a.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];s(e.shapes,d)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));a.material=o}else a.material=s(e.materials,this.material);if(this.children.length>0){a.children=[];for(let o=0;o<this.children.length;o++)a.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];a.animations.push(s(e.animations,l))}}if(t){let o=r(e.geometries),l=r(e.materials),c=r(e.textures),u=r(e.images),d=r(e.shapes),h=r(e.skeletons),p=r(e.animations),g=r(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=a,i;function r(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let a=e.children[i];this.add(a.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Yt.DEFAULT_UP=new O(0,1,0);Yt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ke=class extends Yt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Qf={type:"move"},ja=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ke,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ke,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ke,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let a=null,s=null,r=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){r=!0;for(let M of e.hand.values()){let f=t.getJointPose(M,i),m=this._getHandJoint(c,M);f!==null&&(m.matrix.fromArray(f.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=f.radius),m.visible=f!==null}let u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=u.position.distanceTo(d.position),p=.02,g=.005;c.inputState.pinching&&h>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(a=t.getPose(e.targetRaySpace,i),a===null&&s!==null&&(a=s),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Qf)))}return o!==null&&(o.visible=a!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Ke;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Td={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},zi={h:0,s:0,l:0},jr={h:0,s:0,l:0};function wc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Le=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let a=e;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=gn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,St.colorSpaceToWorking(this,t),this}setRGB(e,t,i,a=St.workingColorSpace){return this.r=e,this.g=t,this.b=i,St.colorSpaceToWorking(this,a),this}setHSL(e,t,i,a=St.workingColorSpace){if(e=Hf(e,1),t=_t(t,0,1),i=_t(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,r=2*i-s;this.r=wc(r,s,e+1/3),this.g=wc(r,s,e),this.b=wc(r,s,e-1/3)}return St.colorSpaceToWorking(this,a),this}setStyle(e,t=gn){function i(s){s!==void 0&&parseFloat(s)<1&&ot("Color: Alpha component of "+e+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=a[1],o=a[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:ot("Color: Unknown color model "+e)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=a[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);ot("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=gn){let i=Td[e.toLowerCase()];return i!==void 0?this.setHex(i,t):ot("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=wi(e.r),this.g=wi(e.g),this.b=wi(e.b),this}copyLinearToSRGB(e){return this.r=ka(e.r),this.g=ka(e.g),this.b=ka(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=gn){return St.workingToColorSpace(mn.copy(this),e),Math.round(_t(mn.r*255,0,255))*65536+Math.round(_t(mn.g*255,0,255))*256+Math.round(_t(mn.b*255,0,255))}getHexString(e=gn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=St.workingColorSpace){St.workingToColorSpace(mn.copy(this),t);let i=mn.r,a=mn.g,s=mn.b,r=Math.max(i,a,s),o=Math.min(i,a,s),l,c,u=(o+r)/2;if(o===r)l=0,c=0;else{let d=r-o;switch(c=u<=.5?d/(r+o):d/(2-r-o),r){case i:l=(a-s)/d+(a<s?6:0);break;case a:l=(s-i)/d+2;break;case s:l=(i-a)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=St.workingColorSpace){return St.workingToColorSpace(mn.copy(this),t),e.r=mn.r,e.g=mn.g,e.b=mn.b,e}getStyle(e=gn){St.workingToColorSpace(mn.copy(this),e);let t=mn.r,i=mn.g,a=mn.b;return e!==gn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(a*255)})`}offsetHSL(e,t,i){return this.getHSL(zi),this.setHSL(zi.h+e,zi.s+t,zi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(zi),e.getHSL(jr);let i=_c(zi.h,jr.h,t),a=_c(zi.s,jr.s,t),s=_c(zi.l,jr.l,t);return this.setHSL(i,a,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,a=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*a,this.g=s[1]*t+s[4]*i+s[7]*a,this.b=s[2]*t+s[5]*i+s[8]*a,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mn=new Le;Le.NAMES=Td;var Dn=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Le(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},un=class extends Yt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Kn,this.environmentIntensity=1,this.environmentRotation=new Kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},jn=new O,_i=new O,Ac=new O,yi=new O,Aa=new O,Ta=new O,yu=new O,Tc=new O,Cc=new O,Dc=new O,Rc=new Ht,Pc=new Ht,Ic=new Ht,Si=class n{constructor(e=new O,t=new O,i=new O){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,a){a.subVectors(i,t),jn.subVectors(e,t),a.cross(jn);let s=a.lengthSq();return s>0?a.multiplyScalar(1/Math.sqrt(s)):a.set(0,0,0)}static getBarycoord(e,t,i,a,s){jn.subVectors(a,t),_i.subVectors(i,t),Ac.subVectors(e,t);let r=jn.dot(jn),o=jn.dot(_i),l=jn.dot(Ac),c=_i.dot(_i),u=_i.dot(Ac),d=r*c-o*o;if(d===0)return s.set(0,0,0),null;let h=1/d,p=(c*l-o*u)*h,g=(r*u-o*l)*h;return s.set(1-p-g,g,p)}static containsPoint(e,t,i,a){return this.getBarycoord(e,t,i,a,yi)===null?!1:yi.x>=0&&yi.y>=0&&yi.x+yi.y<=1}static getInterpolation(e,t,i,a,s,r,o,l){return this.getBarycoord(e,t,i,a,yi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,yi.x),l.addScaledVector(r,yi.y),l.addScaledVector(o,yi.z),l)}static getInterpolatedAttribute(e,t,i,a,s,r){return Rc.setScalar(0),Pc.setScalar(0),Ic.setScalar(0),Rc.fromBufferAttribute(e,t),Pc.fromBufferAttribute(e,i),Ic.fromBufferAttribute(e,a),r.setScalar(0),r.addScaledVector(Rc,s.x),r.addScaledVector(Pc,s.y),r.addScaledVector(Ic,s.z),r}static isFrontFacing(e,t,i,a){return jn.subVectors(i,t),_i.subVectors(e,t),jn.cross(_i).dot(a)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,a){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[a]),this}setFromAttributeAndIndices(e,t,i,a){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,a),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return jn.subVectors(this.c,this.b),_i.subVectors(this.a,this.b),jn.cross(_i).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,a,s){return n.getInterpolation(e,this.a,this.b,this.c,t,i,a,s)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,a=this.b,s=this.c,r,o;Aa.subVectors(a,i),Ta.subVectors(s,i),Tc.subVectors(e,i);let l=Aa.dot(Tc),c=Ta.dot(Tc);if(l<=0&&c<=0)return t.copy(i);Cc.subVectors(e,a);let u=Aa.dot(Cc),d=Ta.dot(Cc);if(u>=0&&d<=u)return t.copy(a);let h=l*d-u*c;if(h<=0&&l>=0&&u<=0)return r=l/(l-u),t.copy(i).addScaledVector(Aa,r);Dc.subVectors(e,s);let p=Aa.dot(Dc),g=Ta.dot(Dc);if(g>=0&&p<=g)return t.copy(s);let M=p*c-l*g;if(M<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(Ta,o);let f=u*g-p*d;if(f<=0&&d-u>=0&&p-g>=0)return yu.subVectors(s,a),o=(d-u)/(d-u+(p-g)),t.copy(a).addScaledVector(yu,o);let m=1/(f+M+h);return r=M*m,o=h*m,t.copy(i).addScaledVector(Aa,r).addScaledVector(Ta,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},di=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,Yn):Yn.fromBufferAttribute(s,r),Yn.applyMatrix4(e.matrixWorld),this.expandByPoint(Yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Yr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Yr.copy(i.boundingBox)),Yr.applyMatrix4(e.matrixWorld),this.union(Yr)}let a=e.children;for(let s=0,r=a.length;s<r;s++)this.expandByObject(a[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Yn),Yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Es),Jr.subVectors(this.max,Es),Ca.subVectors(e.a,Es),Da.subVectors(e.b,Es),Ra.subVectors(e.c,Es),ki.subVectors(Da,Ca),Gi.subVectors(Ra,Da),sa.subVectors(Ca,Ra);let t=[0,-ki.z,ki.y,0,-Gi.z,Gi.y,0,-sa.z,sa.y,ki.z,0,-ki.x,Gi.z,0,-Gi.x,sa.z,0,-sa.x,-ki.y,ki.x,0,-Gi.y,Gi.x,0,-sa.y,sa.x,0];return!Lc(t,Ca,Da,Ra,Jr)||(t=[1,0,0,0,1,0,0,0,1],!Lc(t,Ca,Da,Ra,Jr))?!1:(Zr.crossVectors(ki,Gi),t=[Zr.x,Zr.y,Zr.z],Lc(t,Ca,Da,Ra,Jr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Mi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Mi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Mi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Mi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Mi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Mi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Mi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Mi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Mi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Mi=[new O,new O,new O,new O,new O,new O,new O,new O],Yn=new O,Yr=new di,Ca=new O,Da=new O,Ra=new O,ki=new O,Gi=new O,sa=new O,Es=new O,Jr=new O,Zr=new O,ra=new O;function Lc(n,e,t,i,a){for(let s=0,r=n.length-3;s<=r;s+=3){ra.fromArray(n,s);let o=a.x*Math.abs(ra.x)+a.y*Math.abs(ra.y)+a.z*Math.abs(ra.z),l=e.dot(ra),c=t.dot(ra),u=i.dot(ra);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var en=new O,Kr=new xe,ep=0,Sn=class extends ui{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ep++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=vh,this.updateRanges=[],this.gpuType=Vn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let a=0,s=this.itemSize;a<s;a++)this.array[e+a]=t.array[i+a];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Kr.fromBufferAttribute(this,t),Kr.applyMatrix3(e),this.setXY(t,Kr.x,Kr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)en.fromBufferAttribute(this,t),en.applyMatrix3(e),this.setXYZ(t,en.x,en.y,en.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)en.fromBufferAttribute(this,t),en.applyMatrix4(e),this.setXYZ(t,en.x,en.y,en.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)en.fromBufferAttribute(this,t),en.applyNormalMatrix(e),this.setXYZ(t,en.x,en.y,en.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)en.fromBufferAttribute(this,t),en.transformDirection(e),this.setXYZ(t,en.x,en.y,en.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=oi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Nt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=oi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=oi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=oi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=oi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,a){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),a=Nt(a,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this}setXYZW(e,t,i,a,s){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),a=Nt(a,this.array),s=Nt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}};var Vs=class extends Sn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Hs=class extends Sn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var $e=class extends Sn{constructor(e,t,i){super(new Float32Array(e),t,i)}},tp=new di,ws=new O,Fc=new O,Ai=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):tp.setFromPoints(e).getCenter(i);let a=0;for(let s=0,r=e.length;s<r;s++)a=Math.max(a,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(a),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ws.subVectors(e,this.center);let t=ws.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),a=(i-this.radius)*.5;this.center.addScaledVector(ws,a/i),this.radius+=a}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Fc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ws.copy(e.center).add(Fc)),this.expandByPoint(ws.copy(e.center).sub(Fc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},np=0,zn=new xt,Nc=new Yt,Pa=new O,Cn=new di,As=new di,ln=new O,Et=class n extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:np++}),this.uuid=Ei(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Gf(e)?Hs:Vs)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new ct().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(e),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return zn.makeRotationFromQuaternion(e),this.applyMatrix4(zn),this}rotateX(e){return zn.makeRotationX(e),this.applyMatrix4(zn),this}rotateY(e){return zn.makeRotationY(e),this.applyMatrix4(zn),this}rotateZ(e){return zn.makeRotationZ(e),this.applyMatrix4(zn),this}translate(e,t,i){return zn.makeTranslation(e,t,i),this.applyMatrix4(zn),this}scale(e,t,i){return zn.makeScale(e,t,i),this.applyMatrix4(zn),this}lookAt(e){return Nc.lookAt(e),Nc.updateMatrix(),this.applyMatrix4(Nc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Pa).negate(),this.translate(Pa.x,Pa.y,Pa.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let a=0,s=e.length;a<s;a++){let r=e[a];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new $e(i,3))}else{let i=Math.min(e.length,t.count);for(let a=0;a<i;a++){let s=e[a];t.setXYZ(a,s.x,s.y,s.z||0)}e.length>t.count&&ot("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new di);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,a=t.length;i<a;i++){let s=t[i];Cn.setFromBufferAttribute(s),this.morphTargetsRelative?(ln.addVectors(this.boundingBox.min,Cn.min),this.boundingBox.expandByPoint(ln),ln.addVectors(this.boundingBox.max,Cn.max),this.boundingBox.expandByPoint(ln)):(this.boundingBox.expandByPoint(Cn.min),this.boundingBox.expandByPoint(Cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&rt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ai);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let i=this.boundingSphere.center;if(Cn.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let o=t[s];As.setFromBufferAttribute(o),this.morphTargetsRelative?(ln.addVectors(Cn.min,As.min),Cn.expandByPoint(ln),ln.addVectors(Cn.max,As.max),Cn.expandByPoint(ln)):(Cn.expandByPoint(As.min),Cn.expandByPoint(As.max))}Cn.getCenter(i);let a=0;for(let s=0,r=e.count;s<r;s++)ln.fromBufferAttribute(e,s),a=Math.max(a,i.distanceToSquared(ln));if(t)for(let s=0,r=t.length;s<r;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)ln.fromBufferAttribute(o,c),l&&(Pa.fromBufferAttribute(e,c),ln.add(Pa)),a=Math.max(a,i.distanceToSquared(ln))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&rt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){rt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,a=t.normal,s=t.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new Sn(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));let o=[],l=[];for(let x=0;x<i.count;x++)o[x]=new O,l[x]=new O;let c=new O,u=new O,d=new O,h=new xe,p=new xe,g=new xe,M=new O,f=new O;function m(x,E,C){c.fromBufferAttribute(i,x),u.fromBufferAttribute(i,E),d.fromBufferAttribute(i,C),h.fromBufferAttribute(s,x),p.fromBufferAttribute(s,E),g.fromBufferAttribute(s,C),u.sub(c),d.sub(c),p.sub(h),g.sub(h);let R=1/(p.x*g.y-g.x*p.y);isFinite(R)&&(M.copy(u).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(R),f.copy(d).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(R),o[x].add(M),o[E].add(M),o[C].add(M),l[x].add(f),l[E].add(f),l[C].add(f))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let x=0,E=y.length;x<E;++x){let C=y[x],R=C.start,N=C.count;for(let L=R,P=R+N;L<P;L+=3)m(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let S=new O,v=new O,A=new O,b=new O;function T(x){A.fromBufferAttribute(a,x),b.copy(A);let E=o[x];S.copy(E),S.sub(A.multiplyScalar(A.dot(E))).normalize(),v.crossVectors(b,E);let R=v.dot(l[x])<0?-1:1;r.setXYZW(x,S.x,S.y,S.z,R)}for(let x=0,E=y.length;x<E;++x){let C=y[x],R=C.start,N=C.count;for(let L=R,P=R+N;L<P;L+=3)T(e.getX(L+0)),T(e.getX(L+1)),T(e.getX(L+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Sn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);let a=new O,s=new O,r=new O,o=new O,l=new O,c=new O,u=new O,d=new O;if(e)for(let h=0,p=e.count;h<p;h+=3){let g=e.getX(h+0),M=e.getX(h+1),f=e.getX(h+2);a.fromBufferAttribute(t,g),s.fromBufferAttribute(t,M),r.fromBufferAttribute(t,f),u.subVectors(r,s),d.subVectors(a,s),u.cross(d),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,M),c.fromBufferAttribute(i,f),o.add(u),l.add(u),c.add(u),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(M,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let h=0,p=t.count;h<p;h+=3)a.fromBufferAttribute(t,h+0),s.fromBufferAttribute(t,h+1),r.fromBufferAttribute(t,h+2),u.subVectors(r,s),d.subVectors(a,s),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)ln.fromBufferAttribute(e,t),ln.normalize(),e.setXYZ(t,ln.x,ln.y,ln.z)}toNonIndexed(){function e(o,l){let c=o.array,u=o.itemSize,d=o.normalized,h=new c.constructor(l.length*u),p=0,g=0;for(let M=0,f=l.length;M<f;M++){o.isInterleavedBufferAttribute?p=l[M]*o.data.stride+o.offset:p=l[M]*u;for(let m=0;m<u;m++)h[g++]=c[p++]}return new Sn(h,u,d)}if(this.index===null)return ot("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,a=this.attributes;for(let o in a){let l=a[o],c=e(l,i);t.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let u=0,d=c.length;u<d;u++){let h=c[u],p=e(h,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,l=r.length;o<l;o++){let c=r[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let a={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){let p=c[d];u.push(p.toJSON(e.data))}u.length>0&&(a[l]=u,s=!0)}s&&(e.data.morphAttributes=a,e.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let a=e.attributes;for(let c in a){let u=a[c];this.setAttribute(c,u.clone(t))}let s=e.morphAttributes;for(let c in s){let u=[],d=s[c];for(let h=0,p=d.length;h<p;h++)u.push(d[h].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let c=0,u=r.length;c<u;c++){let d=r[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Lo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=vh,this.updateRanges=[],this.version=0,this.uuid=Ei()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let a=0,s=this.stride;a<s;a++)this.array[e+a]=t.array[i+a];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ei()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ei()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},yn=new O,Ws=class n{constructor(e,t,i,a=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=a}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)yn.fromBufferAttribute(this,t),yn.applyMatrix4(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)yn.fromBufferAttribute(this,t),yn.applyNormalMatrix(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)yn.fromBufferAttribute(this,t),yn.transformDirection(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=oi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Nt(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=Nt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Nt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Nt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Nt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=oi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=oi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=oi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=oi(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,a){return e=e*this.data.stride+this.offset,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),a=Nt(a,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=a,this}setXYZW(e,t,i,a,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),a=Nt(a,this.array),s=Nt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=a,this.data.array[e+3]=s,this}clone(e){if(e===void 0){zs("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let a=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[a+s])}return new Sn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){zs("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let a=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[a+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Uc=new O,ip=new O,ap=new ct,Jn=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,a){return this.normal.set(e,t,i),this.constant=a,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let a=Uc.subVectors(i,t).cross(ip.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(a,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let a=e.delta(Uc),s=this.normal.dot(a);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(r<0||r>1)?null:t.copy(e.start).addScaledVector(a,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||ap.getNormalMatrix(e),a=this.coplanarPoint(Uc).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-a.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},sp=0,fi=class extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:sp++}),this.uuid=Ei(),this.name="",this.type="Material",this.blending=ss,this.side=Zi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=lh,this.blendDst=ch,this.blendEquation=fa,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Le(0,0,0),this.blendAlpha=0,this.depthFunc=Ga,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=gd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=yo,this.stencilZFail=yo,this.stencilZPass=yo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){ot(`Material: parameter '${t}' has value of undefined.`);continue}let a=this[t];if(a===void 0){ot(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}a&&a.isColor?a.set(i):a&&a.isVector2&&i&&i.isVector2||a&&a.isEuler&&i&&i.isEuler||a&&a.isVector3&&i&&i.isVector3?a.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function a(s){let r=[];for(let o in s){let l=s[o];delete l.metadata,r.push(l)}return r}if(t){let s=a(e.textures),r=a(e.images);s.length>0&&(i.textures=s),r.length>0&&(i.images=r)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Le().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Jn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new xe().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new xe().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let a=t.length;i=new Array(a);for(let s=0;s!==a;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},xn=class extends fi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Le(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ia,Ts=new O,La=new O,Fa=new O,Na=new xe,Cs=new xe,Cd=new xt,$r=new O,Ds=new O,Qr=new O,Mu=new xe,Oc=new xe,bu=new xe,bn=class extends Yt{constructor(e=new xn){if(super(),this.isSprite=!0,this.type="Sprite",Ia===void 0){Ia=new Et;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Lo(t,5);Ia.setIndex([0,1,2,0,2,3]),Ia.setAttribute("position",new Ws(i,3,0,!1)),Ia.setAttribute("uv",new Ws(i,2,3,!1))}this.geometry=Ia,this.material=e,this.center=new xe(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&rt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),La.setFromMatrixScale(this.matrixWorld),Cd.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Fa.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&La.multiplyScalar(-Fa.z);let i=this.material.rotation,a,s;i!==0&&(s=Math.cos(i),a=Math.sin(i));let r=this.center;eo($r.set(-.5,-.5,0),Fa,r,La,a,s),eo(Ds.set(.5,-.5,0),Fa,r,La,a,s),eo(Qr.set(.5,.5,0),Fa,r,La,a,s),Mu.set(0,0),Oc.set(1,0),bu.set(1,1);let o=e.ray.intersectTriangle($r,Ds,Qr,!1,Ts);if(o===null&&(eo(Ds.set(-.5,.5,0),Fa,r,La,a,s),Oc.set(0,1),o=e.ray.intersectTriangle($r,Qr,Ds,!1,Ts),o===null))return;let l=e.ray.origin.distanceTo(Ts);l<e.near||l>e.far||t.push({distance:l,point:Ts.clone(),uv:Si.getInterpolation(Ts,$r,Ds,Qr,Mu,Oc,bu,new xe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function eo(n,e,t,i,a,s){Na.subVectors(n,t).addScalar(.5).multiply(i),a!==void 0?(Cs.x=s*Na.x-a*Na.y,Cs.y=a*Na.x+s*Na.y):Cs.copy(Na),n.copy(e),n.x+=Cs.x,n.y+=Cs.y,n.applyMatrix4(Cd)}var bi=new O,Bc=new O,to=new O,no=new O,Ya=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,bi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=bi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(bi.copy(this.origin).addScaledVector(this.direction,t),bi.distanceToSquared(e))}distanceSqToSegment(e,t,i,a){Bc.copy(e).add(t).multiplyScalar(.5),to.copy(t).sub(e).normalize(),no.copy(this.origin).sub(Bc);let s=e.distanceTo(t)*.5,r=-this.direction.dot(to),o=no.dot(this.direction),l=-no.dot(to),c=no.lengthSq(),u=Math.abs(1-r*r),d,h,p,g;if(u>0)if(d=r*l-o,h=r*o-l,g=s*u,d>=0)if(h>=-g)if(h<=g){let M=1/u;d*=M,h*=M,p=d*(d+r*h+2*o)+h*(r*d+h+2*l)+c}else h=s,d=Math.max(0,-(r*h+o)),p=-d*d+h*(h+2*l)+c;else h=-s,d=Math.max(0,-(r*h+o)),p=-d*d+h*(h+2*l)+c;else h<=-g?(d=Math.max(0,-(-r*s+o)),h=d>0?-s:Math.min(Math.max(-s,-l),s),p=-d*d+h*(h+2*l)+c):h<=g?(d=0,h=Math.min(Math.max(-s,-l),s),p=h*(h+2*l)+c):(d=Math.max(0,-(r*s+o)),h=d>0?s:Math.min(Math.max(-s,-l),s),p=-d*d+h*(h+2*l)+c);else h=r>0?-s:s,d=Math.max(0,-(r*h+o)),p=-d*d+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),a&&a.copy(Bc).addScaledVector(to,h),p}intersectSphere(e,t){if(e.radius<0)return null;bi.subVectors(e.center,this.origin);let i=bi.dot(this.direction),a=bi.dot(bi)-i*i,s=e.radius*e.radius;if(a>s)return null;let r=Math.sqrt(s-a),o=i-r,l=i+r;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,a,s,r,o,l,c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(i=(e.min.x-h.x)*c,a=(e.max.x-h.x)*c):(i=(e.max.x-h.x)*c,a=(e.min.x-h.x)*c),u>=0?(s=(e.min.y-h.y)*u,r=(e.max.y-h.y)*u):(s=(e.max.y-h.y)*u,r=(e.min.y-h.y)*u),i>r||s>a||((s>i||isNaN(i))&&(i=s),(r<a||isNaN(a))&&(a=r),d>=0?(o=(e.min.z-h.z)*d,l=(e.max.z-h.z)*d):(o=(e.max.z-h.z)*d,l=(e.min.z-h.z)*d),i>l||o>a)||((o>i||i!==i)&&(i=o),(l<a||a!==a)&&(a=l),a<0)?null:this.at(i>=0?i:a,t)}intersectsBox(e){return this.intersectBox(e,bi)!==null}intersectTriangle(e,t,i,a,s){let r=this.origin,o=this.direction,l=o.x,c=o.y,u=o.z,d=e.x-r.x,h=e.y-r.y,p=e.z-r.z,g=t.x-r.x,M=t.y-r.y,f=t.z-r.z,m=i.x-r.x,y=i.y-r.y,S=i.z-r.z,v=Math.abs(l),A=Math.abs(c),b=Math.abs(u),T,x,E,C,R,N,L,P,k,Y,U,V;if(v>=A&&v>=b?(E=l,N=d,k=g,V=m,l>=0?(T=c,x=u,C=h,R=p,L=M,P=f,Y=y,U=S):(T=u,x=c,C=p,R=h,L=f,P=M,Y=S,U=y)):A>=b?(E=c,N=h,k=M,V=y,c>=0?(T=u,x=l,C=p,R=d,L=f,P=g,Y=S,U=m):(T=l,x=u,C=d,R=p,L=g,P=f,Y=m,U=S)):(E=u,N=p,k=f,V=S,u>=0?(T=l,x=c,C=d,R=h,L=g,P=M,Y=m,U=y):(T=c,x=l,C=h,R=d,L=M,P=g,Y=y,U=m)),E===0)return null;let z=T/E,q=x/E,j=1/E,ee=C-z*N,fe=R-q*N,Ne=L-z*k,Xe=P-q*k,at=Y-z*V,X=U-q*V,ie=at*Xe-X*Ne,Se=ee*X-fe*at,Ye=Ne*fe-Xe*ee;if(a){if(ie<0||Se<0||Ye<0)return null}else if((ie<0||Se<0||Ye<0)&&(ie>0||Se>0||Ye>0))return null;let be=ie+Se+Ye;if(be===0)return null;let et=j*(ie*N+Se*k+Ye*V);return(be>0?et<0:et>0)?null:this.at(et/be,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Lt=class extends fi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Le(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kn,this.combine=hh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Su=new xt,oa=new Ya,io=new Ai,Eu=new O,ao=new O,so=new O,ro=new O,zc=new O,oo=new O,wu=new O,lo=new O,yt=class extends Yt{constructor(e=new Et,t=new Lt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let a=t[i[0]];if(a!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=a.length;s<r;s++){let o=a[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let i=this.geometry,a=i.attributes.position,s=i.morphAttributes.position,r=i.morphTargetsRelative;t.fromBufferAttribute(a,e);let o=this.morphTargetInfluences;if(s&&o){oo.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let u=o[l],d=s[l];u!==0&&(zc.fromBufferAttribute(d,e),r?oo.addScaledVector(zc,u):oo.addScaledVector(zc.sub(t),u))}t.add(oo)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,a=this.material,s=this.matrixWorld;a!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),io.copy(i.boundingSphere),io.applyMatrix4(s),oa.copy(e.ray).recast(e.near),!(io.containsPoint(oa.origin)===!1&&(oa.intersectSphere(io,Eu)===null||oa.origin.distanceToSquared(Eu)>(e.far-e.near)**2))&&(Su.copy(s).invert(),oa.copy(e.ray).applyMatrix4(Su),!(i.boundingBox!==null&&oa.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,oa)))}_computeIntersections(e,t,i){let a,s=this.geometry,r=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,d=s.attributes.normal,h=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(r))for(let g=0,M=h.length;g<M;g++){let f=h[g],m=r[f.materialIndex],y=Math.max(f.start,p.start),S=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let v=y,A=S;v<A;v+=3){let b=o.getX(v),T=o.getX(v+1),x=o.getX(v+2);a=co(this,m,e,i,c,u,d,b,T,x),a&&(a.faceIndex=Math.floor(v/3),a.face.materialIndex=f.materialIndex,t.push(a))}}else{let g=Math.max(0,p.start),M=Math.min(o.count,p.start+p.count);for(let f=g,m=M;f<m;f+=3){let y=o.getX(f),S=o.getX(f+1),v=o.getX(f+2);a=co(this,r,e,i,c,u,d,y,S,v),a&&(a.faceIndex=Math.floor(f/3),t.push(a))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,M=h.length;g<M;g++){let f=h[g],m=r[f.materialIndex],y=Math.max(f.start,p.start),S=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));for(let v=y,A=S;v<A;v+=3){let b=v,T=v+1,x=v+2;a=co(this,m,e,i,c,u,d,b,T,x),a&&(a.faceIndex=Math.floor(v/3),a.face.materialIndex=f.materialIndex,t.push(a))}}else{let g=Math.max(0,p.start),M=Math.min(l.count,p.start+p.count);for(let f=g,m=M;f<m;f+=3){let y=f,S=f+1,v=f+2;a=co(this,r,e,i,c,u,d,y,S,v),a&&(a.faceIndex=Math.floor(f/3),t.push(a))}}}};function rp(n,e,t,i,a,s,r,o){let l;if(e.side===Zt?l=i.intersectTriangle(r,s,a,!0,o):l=i.intersectTriangle(a,s,r,e.side===Zi,o),l===null)return null;lo.copy(o),lo.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(lo);return c<t.near||c>t.far?null:{distance:c,point:lo.clone(),object:n}}function co(n,e,t,i,a,s,r,o,l,c){n.getVertexPosition(o,ao),n.getVertexPosition(l,so),n.getVertexPosition(c,ro);let u=rp(n,e,t,i,ao,so,ro,wu);if(u){let d=new O;Si.getBarycoord(wu,ao,so,ro,d),a&&(u.uv=Si.getInterpolatedAttribute(a,o,l,c,d,new xe)),s&&(u.uv1=Si.getInterpolatedAttribute(s,o,l,c,d,new xe)),r&&(u.normal=Si.getInterpolatedAttribute(r,o,l,c,d,new O),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new O,materialIndex:0};Si.getNormal(ao,so,ro,h.normal),u.face=h,u.barycoord=d}return u}var Xs=class extends Mn{constructor(e=null,t=1,i=1,a,s,r,o,l,c=hn,u=hn,d,h){super(null,r,o,l,c,u,a,s,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var qs=class extends Sn{constructor(e,t,i,a=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=a}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ua=new xt,Au=new xt,ho=[],Tu=new di,op=new xt,Rs=new yt,Ps=new Ai,vn=class extends yt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new qs(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let a=0;a<i;a++)this.setMatrixAt(a,op)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new di),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ua),Tu.copy(e.boundingBox).applyMatrix4(Ua),this.boundingBox.union(Tu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ai),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ua),Ps.copy(e.boundingSphere).applyMatrix4(Ua),this.boundingSphere.union(Ps)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,a=this.morphTexture.source.data.data,s=i.length+1,r=e*s+1;for(let o=0;o<i.length;o++)i[o]=a[r+o]}raycast(e,t){let i=this.matrixWorld,a=this.count;if(Rs.geometry=this.geometry,Rs.material=this.material,Rs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ps.copy(this.boundingSphere),Ps.applyMatrix4(i),e.ray.intersectsSphere(Ps)!==!1))for(let s=0;s<a;s++){this.getMatrixAt(s,Ua),Au.multiplyMatrices(i,Ua),Rs.matrixWorld=Au,Rs.raycast(e,ho);for(let r=0,o=ho.length;r<o;r++){let l=ho[r];l.instanceId=s,l.object=this,t.push(l)}ho.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new qs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,a=i.length+1;this.morphTexture===null&&(this.morphTexture=new Xs(new Float32Array(a*this.count),a,this.count,rl,Vn));let s=this.morphTexture.source.data.data,r=0;for(let c=0;c<i.length;c++)r+=i[c];let o=this.geometry.morphTargetsRelative?1:1-r,l=a*e;return s[l]=o,s.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},la=new Ai,lp=new xe(.5,.5),uo=new O,Ja=class{constructor(e=new Jn,t=new Jn,i=new Jn,a=new Jn,s=new Jn,r=new Jn){this.planes=[e,t,i,a,s,r]}set(e,t,i,a,s,r){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(a),o[4].copy(s),o[5].copy(r),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Zn,i=!1){let a=this.planes,s=e.elements,r=s[0],o=s[1],l=s[2],c=s[3],u=s[4],d=s[5],h=s[6],p=s[7],g=s[8],M=s[9],f=s[10],m=s[11],y=s[12],S=s[13],v=s[14],A=s[15];if(a[0].setComponents(c-r,p-u,m-g,A-y).normalize(),a[1].setComponents(c+r,p+u,m+g,A+y).normalize(),a[2].setComponents(c+o,p+d,m+M,A+S).normalize(),a[3].setComponents(c-o,p-d,m-M,A-S).normalize(),i)a[4].setComponents(l,h,f,v).normalize(),a[5].setComponents(c-l,p-h,m-f,A-v).normalize();else if(a[4].setComponents(c-l,p-h,m-f,A-v).normalize(),t===Zn)a[5].setComponents(c+l,p+h,m+f,A+v).normalize();else if(t===Ha)a[5].setComponents(l,h,f,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),la.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),la.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(la)}intersectsSprite(e){la.center.set(0,0,0);let t=lp.distanceTo(e.center);return la.radius=.7071067811865476+t,la.applyMatrix4(e.matrixWorld),this.intersectsSphere(la)}intersectsSphere(e){let t=this.planes,i=e.center,a=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<a)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let a=t[i];if(uo.x=a.normal.x>0?e.max.x:e.min.x,uo.y=a.normal.y>0?e.max.y:e.min.y,uo.z=a.normal.z>0?e.max.z:e.min.z,a.distanceToPoint(uo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ti=class extends fi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Le(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Cu=new xt,Jc=new Ya,fo=new Ai,po=new O,Hi=class extends Yt{constructor(e=new Et,t=new Ti){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,a=this.matrixWorld,s=e.params.Points.threshold,r=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),fo.copy(i.boundingSphere),fo.applyMatrix4(a),fo.radius+=s,e.ray.intersectsSphere(fo)===!1)return;Cu.copy(a).invert(),Jc.copy(e.ray).applyMatrix4(Cu);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,d=i.attributes.position;if(c!==null){let h=Math.max(0,r.start),p=Math.min(c.count,r.start+r.count);for(let g=h,M=p;g<M;g++){let f=c.getX(g);po.fromBufferAttribute(d,f),Du(po,f,l,a,e,t,this)}}else{let h=Math.max(0,r.start),p=Math.min(d.count,r.start+r.count);for(let g=h,M=p;g<M;g++)po.fromBufferAttribute(d,g),Du(po,g,l,a,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let a=t[i[0]];if(a!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=a.length;s<r;s++){let o=a[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Du(n,e,t,i,a,s,r){let o=Jc.distanceSqToPoint(n);if(o<t){let l=new O;Jc.closestPointToPoint(n,l),l.applyMatrix4(i);let c=a.ray.origin.distanceTo(l);if(c<a.near||c>a.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:r})}}var js=class extends Mn{constructor(e=[],t=Ki,i,a,s,r,o,l,c,u){super(e,t,i,a,s,r,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ys=class extends Mn{constructor(e,t,i,a,s,r,o,l,c){super(e,t,i,a,s,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Wi=class extends Mn{constructor(e,t,i=ni,a,s,r,o=hn,l=hn,c,u=hi,d=1){if(u!==hi&&u!==Qi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:d};super(h,a,s,r,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Xa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Fo=class extends Wi{constructor(e,t=ni,i=Ki,a,s,r=hn,o=hn,l,c=hi){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,i,a,s,r,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Js=class extends Mn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Rt=class n extends Et{constructor(e=1,t=1,i=1,a=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:a,heightSegments:s,depthSegments:r};let o=this;a=Math.floor(a),s=Math.floor(s),r=Math.floor(r);let l=[],c=[],u=[],d=[],h=0,p=0;g("z","y","x",-1,-1,i,t,e,r,s,0),g("z","y","x",1,-1,i,t,-e,r,s,1),g("x","z","y",1,1,e,i,t,a,r,2),g("x","z","y",1,-1,e,i,-t,a,r,3),g("x","y","z",1,-1,e,t,i,a,s,4),g("x","y","z",-1,-1,e,t,-i,a,s,5),this.setIndex(l),this.setAttribute("position",new $e(c,3)),this.setAttribute("normal",new $e(u,3)),this.setAttribute("uv",new $e(d,2));function g(M,f,m,y,S,v,A,b,T,x,E){let C=v/T,R=A/x,N=v/2,L=A/2,P=b/2,k=T+1,Y=x+1,U=0,V=0,z=new O;for(let q=0;q<Y;q++){let j=q*R-L;for(let ee=0;ee<k;ee++){let fe=ee*C-N;z[M]=fe*y,z[f]=j*S,z[m]=P,c.push(z.x,z.y,z.z),z[M]=0,z[f]=0,z[m]=b>0?1:-1,u.push(z.x,z.y,z.z),d.push(ee/T),d.push(1-q/x),U+=1}}for(let q=0;q<x;q++)for(let j=0;j<T;j++){let ee=h+j+k*q,fe=h+j+k*(q+1),Ne=h+(j+1)+k*(q+1),Xe=h+(j+1)+k*q;l.push(ee,fe,Xe),l.push(fe,Ne,Xe),V+=6}o.addGroup(p,V,E),p+=V,h+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Zs=class n extends Et{constructor(e=1,t=1,i=4,a=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:a,heightSegments:s},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),a=Math.max(3,Math.floor(a)),s=Math.max(1,Math.floor(s));let r=[],o=[],l=[],c=[],u=t/2,d=Math.PI/2*e,h=t,p=2*d+h,g=i*2+s,M=a+1,f=new O,m=new O;for(let y=0;y<=g;y++){let S=0,v=0,A=0,b=0;if(y<=i){let E=y/i,C=E*Math.PI/2;v=-u-e*Math.cos(C),A=e*Math.sin(C),b=-e*Math.cos(C),S=E*d}else if(y<=i+s){let E=(y-i)/s;v=-u+E*t,A=e,b=0,S=d+E*h}else{let E=(y-i-s)/i,C=E*Math.PI/2;v=u+e*Math.sin(C),A=e*Math.cos(C),b=e*Math.sin(C),S=d+h+E*d}let T=Math.max(0,Math.min(1,S/p)),x=0;y===0?x=.5/a:y===g&&(x=-.5/a);for(let E=0;E<=a;E++){let C=E/a,R=C*Math.PI*2,N=Math.sin(R),L=Math.cos(R);m.x=-A*L,m.y=v,m.z=A*N,o.push(m.x,m.y,m.z),f.set(-A*L,b,A*N),f.normalize(),l.push(f.x,f.y,f.z),c.push(C+x,T)}if(y>0){let E=(y-1)*M;for(let C=0;C<a;C++){let R=E+C,N=E+C+1,L=y*M+C,P=y*M+C+1;r.push(R,N,L),r.push(N,P,L)}}}this.setIndex(r),this.setAttribute("position",new $e(o,3)),this.setAttribute("normal",new $e(l,3)),this.setAttribute("uv",new $e(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},$n=class n extends Et{constructor(e=1,t=32,i=0,a=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:a},t=Math.max(3,t);let s=[],r=[],o=[],l=[],c=new O,u=new xe;r.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,h=3;d<=t;d++,h+=3){let p=i+d/t*a;c.x=e*Math.cos(p),c.y=e*Math.sin(p),r.push(c.x,c.y,c.z),o.push(0,0,1),u.x=(r[h]/e+1)/2,u.y=(r[h+1]/e+1)/2,l.push(u.x,u.y)}for(let d=1;d<=t;d++)s.push(d,d+1,0);this.setIndex(s),this.setAttribute("position",new $e(r,3)),this.setAttribute("normal",new $e(o,3)),this.setAttribute("uv",new $e(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Bt=class n extends Et{constructor(e=1,t=1,i=1,a=32,s=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:a,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:l};let c=this;a=Math.floor(a),s=Math.floor(s);let u=[],d=[],h=[],p=[],g=0,M=[],f=i/2,m=0;y(),r===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(u),this.setAttribute("position",new $e(d,3)),this.setAttribute("normal",new $e(h,3)),this.setAttribute("uv",new $e(p,2));function y(){let v=new O,A=new O,b=0,T=(t-e)/i;for(let x=0;x<=s;x++){let E=[],C=x/s,R=C*(t-e)+e;for(let N=0;N<=a;N++){let L=N/a,P=L*l+o,k=Math.sin(P),Y=Math.cos(P);A.x=R*k,A.y=-C*i+f,A.z=R*Y,d.push(A.x,A.y,A.z),v.set(k,T,Y).normalize(),h.push(v.x,v.y,v.z),p.push(L,1-C),E.push(g++)}M.push(E)}for(let x=0;x<a;x++)for(let E=0;E<s;E++){let C=M[E][x],R=M[E+1][x],N=M[E+1][x+1],L=M[E][x+1];(e>0||E!==0)&&(u.push(C,R,L),b+=3),(t>0||E!==s-1)&&(u.push(R,N,L),b+=3)}c.addGroup(m,b,0),m+=b}function S(v){let A=g,b=new xe,T=new O,x=0,E=v===!0?e:t,C=v===!0?1:-1;for(let N=1;N<=a;N++)d.push(0,f*C,0),h.push(0,C,0),p.push(.5,.5),g++;let R=g;for(let N=0;N<=a;N++){let P=N/a*l+o,k=Math.cos(P),Y=Math.sin(P);T.x=E*Y,T.y=f*C,T.z=E*k,d.push(T.x,T.y,T.z),h.push(0,C,0),b.x=k*.5+.5,b.y=Y*.5*C+.5,p.push(b.x,b.y),g++}for(let N=0;N<a;N++){let L=A+N,P=R+N;v===!0?u.push(P,P+1,L):u.push(P+1,P,L),x+=3}c.addGroup(m,x,v===!0?1:2),m+=x}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},pi=class n extends Bt{constructor(e=1,t=1,i=32,a=1,s=!1,r=0,o=Math.PI*2){super(0,e,t,i,a,s,r,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:a,openEnded:s,thetaStart:r,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Za=class n extends Et{constructor(e=[],t=[],i=1,a=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:a};let s=[],r=[];o(a),c(i),u(),this.setAttribute("position",new $e(s,3)),this.setAttribute("normal",new $e(s.slice(),3)),this.setAttribute("uv",new $e(r,2)),a===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let S=new O,v=new O,A=new O;for(let b=0;b<t.length;b+=3)p(t[b+0],S),p(t[b+1],v),p(t[b+2],A),l(S,v,A,y)}function l(y,S,v,A){let b=A+1,T=[];for(let x=0;x<=b;x++){T[x]=[];let E=y.clone().lerp(v,x/b),C=S.clone().lerp(v,x/b),R=b-x;for(let N=0;N<=R;N++)N===0&&x===b?T[x][N]=E:T[x][N]=E.clone().lerp(C,N/R)}for(let x=0;x<b;x++)for(let E=0;E<2*(b-x)-1;E++){let C=Math.floor(E/2);E%2===0?(h(T[x][C+1]),h(T[x+1][C]),h(T[x][C])):(h(T[x][C+1]),h(T[x+1][C+1]),h(T[x+1][C]))}}function c(y){let S=new O;for(let v=0;v<s.length;v+=3)S.x=s[v+0],S.y=s[v+1],S.z=s[v+2],S.normalize().multiplyScalar(y),s[v+0]=S.x,s[v+1]=S.y,s[v+2]=S.z}function u(){let y=new O;for(let S=0;S<s.length;S+=3){y.x=s[S+0],y.y=s[S+1],y.z=s[S+2];let v=f(y)/2/Math.PI+.5,A=m(y)/Math.PI+.5;r.push(v,1-A)}g(),d()}function d(){for(let y=0;y<r.length;y+=6){let S=r[y+0],v=r[y+2],A=r[y+4],b=Math.max(S,v,A),T=Math.min(S,v,A);b>.9&&T<.1&&(S<.2&&(r[y+0]+=1),v<.2&&(r[y+2]+=1),A<.2&&(r[y+4]+=1))}}function h(y){s.push(y.x,y.y,y.z)}function p(y,S){let v=y*3;S.x=e[v+0],S.y=e[v+1],S.z=e[v+2]}function g(){let y=new O,S=new O,v=new O,A=new O,b=new xe,T=new xe,x=new xe;for(let E=0,C=0;E<s.length;E+=9,C+=6){y.set(s[E+0],s[E+1],s[E+2]),S.set(s[E+3],s[E+4],s[E+5]),v.set(s[E+6],s[E+7],s[E+8]),b.set(r[C+0],r[C+1]),T.set(r[C+2],r[C+3]),x.set(r[C+4],r[C+5]),A.copy(y).add(S).add(v).divideScalar(3);let R=f(A);M(b,C+0,y,R),M(T,C+2,S,R),M(x,C+4,v,R)}}function M(y,S,v,A){A<0&&y.x===1&&(r[S]=y.x-1),v.x===0&&v.z===0&&(r[S]=A/2/Math.PI+.5)}function f(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}},Ks=class n extends Za{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,a=1/i,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-a,-i,0,-a,i,0,a,-i,0,a,i,-a,-i,0,-a,i,0,a,-i,0,a,i,0,-i,0,-a,i,0,-a,-i,0,a,i,0,a],r=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,r,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var Rn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ot("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,a=this.getPoint(0),s=0;t.push(0);for(let r=1;r<=e;r++)i=this.getPoint(r/e),s+=i.distanceTo(a),t.push(s),a=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),a=0,s=i.length,r;t?r=t:r=e*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(a=Math.floor(o+(l-o)/2),c=i[a]-r,c<0)o=a+1;else if(c>0)l=a-1;else{l=a;break}if(a=l,i[a]===r)return a/(s-1);let u=i[a],h=i[a+1]-u,p=(r-u)/h;return(a+p)/(s-1)}getTangent(e,t){let a=e-1e-4,s=e+1e-4;a<0&&(a=0),s>1&&(s=1);let r=this.getPoint(a),o=this.getPoint(s),l=t||(r.isVector2?new xe:new O);return l.copy(o).sub(r).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new O,a=[],s=[],r=[],o=new O,l=new xt;for(let p=0;p<=e;p++){let g=p/e;a[p]=this.getTangentAt(g,new O)}s[0]=new O,r[0]=new O;let c=Number.MAX_VALUE,u=Math.abs(a[0].x),d=Math.abs(a[0].y),h=Math.abs(a[0].z);u<=c&&(c=u,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),h<=c&&i.set(0,0,1),o.crossVectors(a[0],i).normalize(),s[0].crossVectors(a[0],o),r[0].crossVectors(a[0],s[0]);for(let p=1;p<=e;p++){if(s[p]=s[p-1].clone(),r[p]=r[p-1].clone(),o.crossVectors(a[p-1],a[p]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(_t(a[p-1].dot(a[p]),-1,1));s[p].applyMatrix4(l.makeRotationAxis(o,g))}r[p].crossVectors(a[p],s[p])}if(t===!0){let p=Math.acos(_t(s[0].dot(s[e]),-1,1));p/=e,a[0].dot(o.crossVectors(s[0],s[e]))>0&&(p=-p);for(let g=1;g<=e;g++)s[g].applyMatrix4(l.makeRotationAxis(a[g],p*g)),r[g].crossVectors(a[g],s[g])}return{tangents:a,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ka=class extends Rn{constructor(e=0,t=0,i=1,a=1,s=0,r=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=a,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new xe){let i=t,a=Math.PI*2,s=this.aEndAngle-this.aStartAngle,r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=a;for(;s>a;)s-=a;s<Number.EPSILON&&(r?s=0:s=a),this.aClockwise===!0&&!r&&(s===a?s=-a:s=s-a);let o=this.aStartAngle+e*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),d=Math.sin(this.aRotation),h=l-this.aX,p=c-this.aY;l=h*u-p*d+this.aX,c=h*d+p*u+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},No=class extends Ka{constructor(e,t,i,a,s,r){super(e,t,i,i,a,s,r),this.isArcCurve=!0,this.type="ArcCurve"}};function Mh(){let n=0,e=0,t=0,i=0;function a(s,r,o,l){n=s,e=o,t=-3*s+3*r-2*o-l,i=2*s-2*r+o+l}return{initCatmullRom:function(s,r,o,l,c){a(r,o,c*(o-s),c*(l-r))},initNonuniformCatmullRom:function(s,r,o,l,c,u,d){let h=(r-s)/c-(o-s)/(c+u)+(o-r)/u,p=(o-r)/u-(l-r)/(u+d)+(l-o)/d;h*=u,p*=u,a(r,o,h,p)},calc:function(s){let r=s*s,o=r*s;return n+e*s+t*r+i*o}}}var Ru=new O,Pu=new O,kc=new Mh,Gc=new Mh,Vc=new Mh,$a=class extends Rn{constructor(e=[],t=!1,i="centripetal",a=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=a}getPoint(e,t=new O){let i=t,a=this.points,s=a.length,r=(s-(this.closed?0:1))*e,o=Math.floor(r),l=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,u;this.closed||o>0?c=a[(o-1)%s]:(Pu.subVectors(a[0],a[1]).add(a[0]),c=Pu);let d=a[o%s],h=a[(o+1)%s];if(this.closed||o+2<s?u=a[(o+2)%s]:(Ru.subVectors(a[s-1],a[s-2]).add(a[s-1]),u=Ru),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(d),p),M=Math.pow(d.distanceToSquared(h),p),f=Math.pow(h.distanceToSquared(u),p);M<1e-4&&(M=1),g<1e-4&&(g=M),f<1e-4&&(f=M),kc.initNonuniformCatmullRom(c.x,d.x,h.x,u.x,g,M,f),Gc.initNonuniformCatmullRom(c.y,d.y,h.y,u.y,g,M,f),Vc.initNonuniformCatmullRom(c.z,d.z,h.z,u.z,g,M,f)}else this.curveType==="catmullrom"&&(kc.initCatmullRom(c.x,d.x,h.x,u.x,this.tension),Gc.initCatmullRom(c.y,d.y,h.y,u.y,this.tension),Vc.initCatmullRom(c.z,d.z,h.z,u.z,this.tension));return i.set(kc.calc(l),Gc.calc(l),Vc.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let a=e.points[t];this.points.push(a.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let a=this.points[t];e.points.push(a.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let a=e.points[t];this.points.push(new O().fromArray(a))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Iu(n,e,t,i,a){let s=(i-e)*.5,r=(a-t)*.5,o=n*n,l=n*o;return(2*t-2*i+s+r)*l+(-3*t+3*i-2*s-r)*o+s*n+t}function cp(n,e){let t=1-n;return t*t*e}function hp(n,e){return 2*(1-n)*n*e}function up(n,e){return n*n*e}function Ls(n,e,t,i){return cp(n,e)+hp(n,t)+up(n,i)}function dp(n,e){let t=1-n;return t*t*t*e}function fp(n,e){let t=1-n;return 3*t*t*n*e}function pp(n,e){return 3*(1-n)*n*n*e}function mp(n,e){return n*n*n*e}function Fs(n,e,t,i,a){return dp(n,e)+fp(n,t)+pp(n,i)+mp(n,a)}var $s=class extends Rn{constructor(e=new xe,t=new xe,i=new xe,a=new xe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=a}getPoint(e,t=new xe){let i=t,a=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(Fs(e,a.x,s.x,r.x,o.x),Fs(e,a.y,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Uo=class extends Rn{constructor(e=new O,t=new O,i=new O,a=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=a}getPoint(e,t=new O){let i=t,a=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(Fs(e,a.x,s.x,r.x,o.x),Fs(e,a.y,s.y,r.y,o.y),Fs(e,a.z,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Qs=class extends Rn{constructor(e=new xe,t=new xe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new xe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new xe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oo=class extends Rn{constructor(e=new O,t=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new O){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new O){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},er=class extends Rn{constructor(e=new xe,t=new xe,i=new xe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new xe){let i=t,a=this.v0,s=this.v1,r=this.v2;return i.set(Ls(e,a.x,s.x,r.x),Ls(e,a.y,s.y,r.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},tr=class extends Rn{constructor(e=new O,t=new O,i=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new O){let i=t,a=this.v0,s=this.v1,r=this.v2;return i.set(Ls(e,a.x,s.x,r.x),Ls(e,a.y,s.y,r.y),Ls(e,a.z,s.z,r.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},nr=class extends Rn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new xe){let i=t,a=this.points,s=(a.length-1)*e,r=Math.floor(s),o=s-r,l=a[r===0?r:r-1],c=a[r],u=a[r>a.length-2?a.length-1:r+1],d=a[r>a.length-3?a.length-1:r+2];return i.set(Iu(o,l.x,c.x,u.x,d.x),Iu(o,l.y,c.y,u.y,d.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let a=e.points[t];this.points.push(a.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let a=this.points[t];e.points.push(a.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let a=e.points[t];this.points.push(new xe().fromArray(a))}return this}},Bo=Object.freeze({__proto__:null,ArcCurve:No,CatmullRomCurve3:$a,CubicBezierCurve:$s,CubicBezierCurve3:Uo,EllipseCurve:Ka,LineCurve:Qs,LineCurve3:Oo,QuadraticBezierCurve:er,QuadraticBezierCurve3:tr,SplineCurve:nr}),zo=class extends Rn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Bo[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),a=this.getCurveLengths(),s=0;for(;s<a.length;){if(a[s]>=i){let r=a[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-r/l;return o.getPointAt(c,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,a=this.curves.length;i<a;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let a=0,s=this.curves;a<s.length;a++){let r=s[a],o=r.isEllipseCurve?e*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?e*r.points.length:e,l=r.getPoints(o);for(let c=0;c<l.length;c++){let u=l[c];i&&i.equals(u)||(t.push(u),i=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let a=e.curves[t];this.curves.push(a.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let a=this.curves[t];e.curves.push(a.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let a=e.curves[t];this.curves.push(new Bo[a.type]().fromJSON(a))}return this}},ir=class extends zo{constructor(e){super(),this.type="Path",this.currentPoint=new xe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Qs(this.currentPoint.clone(),new xe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,a){let s=new er(this.currentPoint.clone(),new xe(e,t),new xe(i,a));return this.curves.push(s),this.currentPoint.set(i,a),this}bezierCurveTo(e,t,i,a,s,r){let o=new $s(this.currentPoint.clone(),new xe(e,t),new xe(i,a),new xe(s,r));return this.curves.push(o),this.currentPoint.set(s,r),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new nr(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,a,s,r){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,a,s,r),this}absarc(e,t,i,a,s,r){return this.absellipse(e,t,i,i,a,s,r),this}ellipse(e,t,i,a,s,r,o,l){let c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+c,t+u,i,a,s,r,o,l),this}absellipse(e,t,i,a,s,r,o,l){let c=new Ka(e,t,i,a,s,r,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Qn=class extends ir{constructor(e){super(e),this.uuid=Ei(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,a=this.holes.length;i<a;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let a=e.holes[t];this.holes.push(a.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let a=this.holes[t];e.holes.push(a.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let a=e.holes[t];this.holes.push(new ir().fromJSON(a))}return this}};function gp(n,e,t=2){let i=e&&e.length,a=i?e[0]*t:n.length,s=Dd(n,0,a,t,!0),r=[];if(!s||s.next===s.prev)return r;let o,l,c;if(i&&(s=Mp(n,e,s,t)),n.length>80*t){o=n[0],l=n[1];let u=o,d=l;for(let h=t;h<a;h+=t){let p=n[h],g=n[h+1];p<o&&(o=p),g<l&&(l=g),p>u&&(u=p),g>d&&(d=g)}c=Math.max(u-o,d-l),c=c!==0?32767/c:0}return ar(s,r,t,o,l,c,0),r}function Dd(n,e,t,i,a){let s;if(a===Ip(n,e,t,i)>0)for(let r=e;r<t;r+=i)s=Lu(r/i|0,n[r],n[r+1],s);else for(let r=t-i;r>=e;r-=i)s=Lu(r/i|0,n[r],n[r+1],s);return s&&Qa(s,s.next)&&(rr(s),s=s.next),s}function ha(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Qa(t,t.next)||Wt(t.prev,t,t.next)===0)){if(rr(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function ar(n,e,t,i,a,s,r){if(!n)return;!r&&s&&Ap(n,i,a,s);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(s?vp(n,i,a,s):xp(n)){e.push(l.i,n.i,c.i),rr(n),n=c.next,o=c.next;continue}if(n=c,n===o){r?r===1?(n=_p(ha(n),e),ar(n,e,t,i,a,s,2)):r===2&&yp(n,e,t,i,a,s):ar(ha(n),e,t,i,a,s,1);break}}}function xp(n){let e=n.prev,t=n,i=n.next;if(Wt(e,t,i)>=0)return!1;let a=e.x,s=t.x,r=i.x,o=e.y,l=t.y,c=i.y,u=Math.min(a,s,r),d=Math.min(o,l,c),h=Math.max(a,s,r),p=Math.max(o,l,c),g=i.next;for(;g!==e;){if(g.x>=u&&g.x<=h&&g.y>=d&&g.y<=p&&Is(a,o,s,l,r,c,g.x,g.y)&&Wt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function vp(n,e,t,i){let a=n.prev,s=n,r=n.next;if(Wt(a,s,r)>=0)return!1;let o=a.x,l=s.x,c=r.x,u=a.y,d=s.y,h=r.y,p=Math.min(o,l,c),g=Math.min(u,d,h),M=Math.max(o,l,c),f=Math.max(u,d,h),m=Zc(p,g,e,t,i),y=Zc(M,f,e,t,i),S=n.prevZ,v=n.nextZ;for(;S&&S.z>=m&&v&&v.z<=y;){if(S.x>=p&&S.x<=M&&S.y>=g&&S.y<=f&&S!==a&&S!==r&&Is(o,u,l,d,c,h,S.x,S.y)&&Wt(S.prev,S,S.next)>=0||(S=S.prevZ,v.x>=p&&v.x<=M&&v.y>=g&&v.y<=f&&v!==a&&v!==r&&Is(o,u,l,d,c,h,v.x,v.y)&&Wt(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;S&&S.z>=m;){if(S.x>=p&&S.x<=M&&S.y>=g&&S.y<=f&&S!==a&&S!==r&&Is(o,u,l,d,c,h,S.x,S.y)&&Wt(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;v&&v.z<=y;){if(v.x>=p&&v.x<=M&&v.y>=g&&v.y<=f&&v!==a&&v!==r&&Is(o,u,l,d,c,h,v.x,v.y)&&Wt(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function _p(n,e){let t=n;do{let i=t.prev,a=t.next.next;!Qa(i,a)&&Pd(i,t,t.next,a)&&sr(i,a)&&sr(a,i)&&(e.push(i.i,t.i,a.i),rr(t),rr(t.next),t=n=a),t=t.next}while(t!==n);return ha(t)}function yp(n,e,t,i,a,s){let r=n;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&Dp(r,o)){let l=Id(r,o);r=ha(r,r.next),l=ha(l,l.next),ar(r,e,t,i,a,s,0),ar(l,e,t,i,a,s,0);return}o=o.next}r=r.next}while(r!==n)}function Mp(n,e,t,i){let a=[];for(let s=0,r=e.length;s<r;s++){let o=e[s]*i,l=s<r-1?e[s+1]*i:n.length,c=Dd(n,o,l,i,!1);c===c.next&&(c.steiner=!0),a.push(Cp(c))}a.sort(bp);for(let s=0;s<a.length;s++)t=Sp(a[s],t);return t}function bp(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),a=(e.next.y-e.y)/(e.next.x-e.x);t=i-a}return t}function Sp(n,e){let t=Ep(n,e);if(!t)return e;let i=Id(t,n);return ha(i,i.next),ha(t,t.next)}function Ep(n,e){let t=e,i=n.x,a=n.y,s=-1/0,r;if(Qa(n,t))return t;do{if(Qa(n,t.next))return t.next;if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){let d=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=i&&d>s&&(s=d,r=t.x<t.next.x?t:t.next,d===i))return r}t=t.next}while(t!==e);if(!r)return null;let o=r,l=r.x,c=r.y,u=1/0;t=r;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Rd(a<c?i:s,a,l,c,a<c?s:i,a,t.x,t.y)){let d=Math.abs(a-t.y)/(i-t.x);sr(t,n)&&(d<u||d===u&&(t.x>r.x||t.x===r.x&&wp(r,t)))&&(r=t,u=d)}t=t.next}while(t!==o);return r}function wp(n,e){return Wt(n.prev,n,e.prev)<0&&Wt(e.next,n,n.next)<0}function Ap(n,e,t,i){let a=n;do a.z===0&&(a.z=Zc(a.x,a.y,e,t,i)),a.prevZ=a.prev,a.nextZ=a.next,a=a.next;while(a!==n);a.prevZ.nextZ=null,a.prevZ=null,Tp(a)}function Tp(n){let e,t=1;do{let i=n,a;n=null;let s=null;for(e=0;i;){e++;let r=i,o=0;for(let c=0;c<t&&(o++,r=r.nextZ,!!r);c++);let l=t;for(;o>0||l>0&&r;)o!==0&&(l===0||!r||i.z<=r.z)?(a=i,i=i.nextZ,o--):(a=r,r=r.nextZ,l--),s?s.nextZ=a:n=a,a.prevZ=s,s=a;i=r}s.nextZ=null,t*=2}while(e>1);return n}function Zc(n,e,t,i,a){return n=(n-t)*a|0,e=(e-i)*a|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function Cp(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Rd(n,e,t,i,a,s,r,o){return(a-r)*(e-o)>=(n-r)*(s-o)&&(n-r)*(i-o)>=(t-r)*(e-o)&&(t-r)*(s-o)>=(a-r)*(i-o)}function Is(n,e,t,i,a,s,r,o){return!(n===r&&e===o)&&Rd(n,e,t,i,a,s,r,o)}function Dp(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Rp(n,e)&&(sr(n,e)&&sr(e,n)&&Pp(n,e)&&(Wt(n.prev,n,e.prev)||Wt(n,e.prev,e))||Qa(n,e)&&Wt(n.prev,n,n.next)>0&&Wt(e.prev,e,e.next)>0)}function Wt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Qa(n,e){return n.x===e.x&&n.y===e.y}function Pd(n,e,t,i){let a=go(Wt(n,e,t)),s=go(Wt(n,e,i)),r=go(Wt(t,i,n)),o=go(Wt(t,i,e));return!!(a!==s&&r!==o||a===0&&mo(n,t,e)||s===0&&mo(n,i,e)||r===0&&mo(t,n,i)||o===0&&mo(t,e,i))}function mo(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function go(n){return n>0?1:n<0?-1:0}function Rp(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Pd(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function sr(n,e){return Wt(n.prev,n,n.next)<0?Wt(n,e,n.next)>=0&&Wt(n,n.prev,e)>=0:Wt(n,e,n.prev)<0||Wt(n,n.next,e)<0}function Pp(n,e){let t=n,i=!1,a=(n.x+e.x)/2,s=(n.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&a<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Id(n,e){let t=Kc(n.i,n.x,n.y),i=Kc(e.i,e.x,e.y),a=n.next,s=e.prev;return n.next=e,e.prev=n,t.next=a,a.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function Lu(n,e,t,i){let a=Kc(n,e,t);return i?(a.next=i.next,a.prev=i,i.next.prev=a,i.next=a):(a.prev=a,a.next=a),a}function rr(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Kc(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ip(n,e,t,i){let a=0;for(let s=e,r=t-i;s<t;s+=i)a+=(n[r]-n[s])*(n[s+1]+n[r+1]),r=s;return a}var $c=class{static triangulate(e,t,i=2){return gp(e,t,i)}},ci=class n{static area(e){let t=e.length,i=0;for(let a=t-1,s=0;s<t;a=s++)i+=e[a].x*e[s].y-e[s].x*e[a].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],a=[],s=[];Fu(e),Nu(i,e);let r=e.length;t.forEach(Fu);for(let l=0;l<t.length;l++)a.push(r),r+=t[l].length,Nu(i,t[l]);let o=$c.triangulate(i,a);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function Fu(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Nu(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var Xi=class n extends Et{constructor(e=new Qn([new xe(.5,.5),new xe(-.5,.5),new xe(-.5,-.5),new xe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,a=[],s=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];r(c)}this.setAttribute("position",new $e(a,3)),this.setAttribute("uv",new $e(s,2)),this.computeVertexNormals();function r(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1,h=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:p-.1,M=t.bevelOffset!==void 0?t.bevelOffset:0,f=t.bevelSegments!==void 0?t.bevelSegments:3,m=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:Lp,S,v=!1,A,b,T,x;if(m){S=m.getSpacedPoints(u),v=!0,h=!1;let oe=m.isCatmullRomCurve3?m.closed:!1;A=m.computeFrenetFrames(u,oe),b=new O,T=new O,x=new O}h||(f=0,p=0,g=0,M=0);let E=o.extractPoints(c),C=E.shape,R=E.holes;if(!ci.isClockWise(C)){C=C.reverse();for(let oe=0,pe=R.length;oe<pe;oe++){let ue=R[oe];ci.isClockWise(ue)&&(R[oe]=ue.reverse())}}function L(oe){let ue=10000000000000001e-36,K=oe[0];for(let Q=1;Q<=oe.length;Q++){let ye=Q%oe.length,me=oe[ye],Ee=me.x-K.x,Be=me.y-K.y,F=Ee*Ee+Be*Be,tt=Math.max(Math.abs(me.x),Math.abs(me.y),Math.abs(K.x),Math.abs(K.y)),nt=ue*tt*tt;if(F<=nt){oe.splice(ye,1),Q--;continue}K=me}}L(C),R.forEach(L);let P=R.length,k=C;for(let oe=0;oe<P;oe++){let pe=R[oe];C=C.concat(pe)}function Y(oe,pe,ue){return pe||rt("ExtrudeGeometry: vec does not exist"),oe.clone().addScaledVector(pe,ue)}let U=C.length;function V(oe,pe,ue){let K,Q,ye,me=oe.x-pe.x,Ee=oe.y-pe.y,Be=ue.x-oe.x,F=ue.y-oe.y,tt=me*me+Ee*Ee,nt=me*F-Ee*Be;if(Math.abs(nt)>Number.EPSILON){let D=Math.sqrt(tt),_=Math.sqrt(Be*Be+F*F),W=pe.x-Ee/D,B=pe.y+me/D,J=ue.x-F/_,Z=ue.y+Be/_,re=((J-W)*F-(Z-B)*Be)/(me*F-Ee*Be);K=W+me*re-oe.x,Q=B+Ee*re-oe.y;let $=K*K+Q*Q;if($<=2)return new xe(K,Q);ye=Math.sqrt($/2)}else{let D=!1;me>Number.EPSILON?Be>Number.EPSILON&&(D=!0):me<-Number.EPSILON?Be<-Number.EPSILON&&(D=!0):Math.sign(Ee)===Math.sign(F)&&(D=!0),D?(K=-Ee,Q=me,ye=Math.sqrt(tt)):(K=me,Q=Ee,ye=Math.sqrt(tt/2))}return new xe(K/ye,Q/ye)}let z=[];for(let oe=0,pe=k.length,ue=pe-1,K=oe+1;oe<pe;oe++,ue++,K++)ue===pe&&(ue=0),K===pe&&(K=0),z[oe]=V(k[oe],k[ue],k[K]);let q=[],j,ee=z.concat();for(let oe=0,pe=P;oe<pe;oe++){let ue=R[oe];j=[];for(let K=0,Q=ue.length,ye=Q-1,me=K+1;K<Q;K++,ye++,me++)ye===Q&&(ye=0),me===Q&&(me=0),j[K]=V(ue[K],ue[ye],ue[me]);q.push(j),ee=ee.concat(j)}let fe;if(f===0)fe=ci.triangulateShape(k,R);else{let oe=[],pe=[];for(let ue=0;ue<f;ue++){let K=ue/f,Q=p*Math.cos(K*Math.PI/2),ye=g*Math.sin(K*Math.PI/2)+M;for(let me=0,Ee=k.length;me<Ee;me++){let Be=Y(k[me],z[me],ye);Se(Be.x,Be.y,-Q),K===0&&oe.push(Be)}for(let me=0,Ee=P;me<Ee;me++){let Be=R[me];j=q[me];let F=[];for(let tt=0,nt=Be.length;tt<nt;tt++){let D=Y(Be[tt],j[tt],ye);Se(D.x,D.y,-Q),K===0&&F.push(D)}K===0&&pe.push(F)}}fe=ci.triangulateShape(oe,pe)}let Ne=fe.length,Xe=g+M;for(let oe=0;oe<U;oe++){let pe=h?Y(C[oe],ee[oe],Xe):C[oe];v?(T.copy(A.normals[0]).multiplyScalar(pe.x),b.copy(A.binormals[0]).multiplyScalar(pe.y),x.copy(S[0]).add(T).add(b),Se(x.x,x.y,x.z)):Se(pe.x,pe.y,0)}for(let oe=1;oe<=u;oe++)for(let pe=0;pe<U;pe++){let ue=h?Y(C[pe],ee[pe],Xe):C[pe];v?(T.copy(A.normals[oe]).multiplyScalar(ue.x),b.copy(A.binormals[oe]).multiplyScalar(ue.y),x.copy(S[oe]).add(T).add(b),Se(x.x,x.y,x.z)):Se(ue.x,ue.y,d/u*oe)}for(let oe=f-1;oe>=0;oe--){let pe=oe/f,ue=p*Math.cos(pe*Math.PI/2),K=g*Math.sin(pe*Math.PI/2)+M;for(let Q=0,ye=k.length;Q<ye;Q++){let me=Y(k[Q],z[Q],K);Se(me.x,me.y,d+ue)}for(let Q=0,ye=R.length;Q<ye;Q++){let me=R[Q];j=q[Q];for(let Ee=0,Be=me.length;Ee<Be;Ee++){let F=Y(me[Ee],j[Ee],K);v?Se(F.x,F.y+S[u-1].y,S[u-1].x+ue):Se(F.x,F.y,d+ue)}}}at(),X();function at(){let oe=a.length/3;if(h){let pe=0,ue=U*pe;for(let K=0;K<Ne;K++){let Q=fe[K];Ye(Q[2]+ue,Q[1]+ue,Q[0]+ue)}pe=u+f*2,ue=U*pe;for(let K=0;K<Ne;K++){let Q=fe[K];Ye(Q[0]+ue,Q[1]+ue,Q[2]+ue)}}else{for(let pe=0;pe<Ne;pe++){let ue=fe[pe];Ye(ue[2],ue[1],ue[0])}for(let pe=0;pe<Ne;pe++){let ue=fe[pe];Ye(ue[0]+U*u,ue[1]+U*u,ue[2]+U*u)}}i.addGroup(oe,a.length/3-oe,0)}function X(){let oe=a.length/3,pe=0;ie(k,pe),pe+=k.length;for(let ue=0,K=R.length;ue<K;ue++){let Q=R[ue];ie(Q,pe),pe+=Q.length}i.addGroup(oe,a.length/3-oe,1)}function ie(oe,pe){let ue=oe.length;for(;--ue>=0;){let K=ue,Q=ue-1;Q<0&&(Q=oe.length-1);for(let ye=0,me=u+f*2;ye<me;ye++){let Ee=U*ye,Be=U*(ye+1),F=pe+K+Ee,tt=pe+Q+Ee,nt=pe+Q+Be,D=pe+K+Be;be(F,tt,nt,D)}}}function Se(oe,pe,ue){l.push(oe),l.push(pe),l.push(ue)}function Ye(oe,pe,ue){et(oe),et(pe),et(ue);let K=a.length/3,Q=y.generateTopUV(i,a,K-3,K-2,K-1);Je(Q[0]),Je(Q[1]),Je(Q[2])}function be(oe,pe,ue,K){et(oe),et(pe),et(K),et(pe),et(ue),et(K);let Q=a.length/3,ye=y.generateSideWallUV(i,a,Q-6,Q-3,Q-2,Q-1);Je(ye[0]),Je(ye[1]),Je(ye[3]),Je(ye[1]),Je(ye[2]),Je(ye[3])}function et(oe){a.push(l[oe*3+0]),a.push(l[oe*3+1]),a.push(l[oe*3+2])}function Je(oe){s.push(oe.x),s.push(oe.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return Fp(t,i,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let o=t[e.shapes[s]];i.push(o)}let a=e.options.extrudePath;return a!==void 0&&(e.options.extrudePath=new Bo[a.type]().fromJSON(a)),new n(i,e.options)}},Lp={generateTopUV:function(n,e,t,i,a){let s=e[t*3],r=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[a*3],u=e[a*3+1];return[new xe(s,r),new xe(o,l),new xe(c,u)]},generateSideWallUV:function(n,e,t,i,a,s){let r=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],u=e[i*3+1],d=e[i*3+2],h=e[a*3],p=e[a*3+1],g=e[a*3+2],M=e[s*3],f=e[s*3+1],m=e[s*3+2];return Math.abs(o-u)<Math.abs(r-c)?[new xe(r,1-l),new xe(c,1-d),new xe(h,1-g),new xe(M,1-m)]:[new xe(o,1-l),new xe(u,1-d),new xe(p,1-g),new xe(f,1-m)]}};function Fp(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,a=n.length;i<a;i++){let s=n[i];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var or=class n extends Za{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,a=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(a,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},lr=class n extends Et{constructor(e=[new xe(0,-.5),new xe(.5,0),new xe(0,.5)],t=12,i=0,a=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:a},t=Math.floor(t),a=_t(a,0,Math.PI*2);let s=[],r=[],o=[],l=[],c=[],u=1/t,d=new O,h=new xe,p=new O,g=new O,M=new O,f=0,m=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:f=e[y+1].x-e[y].x,m=e[y+1].y-e[y].y,p.x=m*1,p.y=-f,p.z=m*0,M.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case e.length-1:l.push(M.x,M.y,M.z);break;default:f=e[y+1].x-e[y].x,m=e[y+1].y-e[y].y,p.x=m*1,p.y=-f,p.z=m*0,g.copy(p),p.x+=M.x,p.y+=M.y,p.z+=M.z,p.normalize(),l.push(p.x,p.y,p.z),M.copy(g)}for(let y=0;y<=t;y++){let S=i+y*u*a,v=Math.sin(S),A=Math.cos(S);for(let b=0;b<=e.length-1;b++){d.x=e[b].x*v,d.y=e[b].y,d.z=e[b].x*A,r.push(d.x,d.y,d.z),h.x=y/t,h.y=b/(e.length-1),o.push(h.x,h.y);let T=l[3*b+0]*v,x=l[3*b+1],E=l[3*b+0]*A;c.push(T,x,E)}}for(let y=0;y<t;y++)for(let S=0;S<e.length-1;S++){let v=S+y*e.length,A=v,b=v+e.length,T=v+e.length+1,x=v+1;s.push(A,b,x),s.push(T,x,b)}this.setIndex(s),this.setAttribute("position",new $e(r,3)),this.setAttribute("uv",new $e(o,2)),this.setAttribute("normal",new $e(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.points,e.segments,e.phiStart,e.phiLength)}},cr=class n extends Za{constructor(e=1,t=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],a=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,a,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Jt=class n extends Et{constructor(e=1,t=1,i=1,a=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:a};let s=e/2,r=t/2,o=Math.floor(i),l=Math.floor(a),c=o+1,u=l+1,d=e/o,h=t/l,p=[],g=[],M=[],f=[];for(let m=0;m<u;m++){let y=m*h-r;for(let S=0;S<c;S++){let v=S*d-s;g.push(v,-y,0),M.push(0,0,1),f.push(S/o),f.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let S=y+c*m,v=y+c*(m+1),A=y+1+c*(m+1),b=y+1+c*m;p.push(S,v,b),p.push(v,A,b)}this.setIndex(p),this.setAttribute("position",new $e(g,3)),this.setAttribute("normal",new $e(M,3)),this.setAttribute("uv",new $e(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var es=class n extends Et{constructor(e=new Qn([new xe(0,.5),new xe(-.5,-.5),new xe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],a=[],s=[],r=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let u=0;u<e.length;u++)c(e[u]),this.addGroup(o,l,u),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new $e(a,3)),this.setAttribute("normal",new $e(s,3)),this.setAttribute("uv",new $e(r,2));function c(u){let d=a.length/3,h=u.extractPoints(t),p=h.shape,g=h.holes;ci.isClockWise(p)===!1&&(p=p.reverse());for(let f=0,m=g.length;f<m;f++){let y=g[f];ci.isClockWise(y)===!0&&(g[f]=y.reverse())}let M=ci.triangulateShape(p,g);for(let f=0,m=g.length;f<m;f++){let y=g[f];p=p.concat(y)}for(let f=0,m=p.length;f<m;f++){let y=p[f];a.push(y.x,y.y,0),s.push(0,0,1),r.push(y.x,y.y)}for(let f=0,m=M.length;f<m;f++){let y=M[f],S=y[0]+d,v=y[1]+d,A=y[2]+d;i.push(S,v,A),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Np(t,e)}static fromJSON(e,t){let i=[];for(let a=0,s=e.shapes.length;a<s;a++){let r=t[e.shapes[a]];i.push(r)}return new n(i,e.curveSegments)}};function Np(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let a=n[t];e.shapes.push(a.uuid)}else e.shapes.push(n.uuid);return e}var ut=class n extends Et{constructor(e=1,t=32,i=16,a=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:a,phiLength:s,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(r+o,Math.PI),c=0,u=[],d=new O,h=new O,p=[],g=[],M=[],f=[];for(let m=0;m<=i;m++){let y=[],S=m/i,v=r+S*o,A=e*Math.cos(v),b=Math.sqrt(e*e-A*A),T=0;m===0&&r===0?T=.5/t:m===i&&l===Math.PI&&(T=-.5/t);for(let x=0;x<=t;x++){let E=x/t,C=a+E*s;d.x=-b*Math.cos(C),d.y=A,d.z=b*Math.sin(C),g.push(d.x,d.y,d.z),h.copy(d).normalize(),M.push(h.x,h.y,h.z),f.push(E+T,1-S),y.push(c++)}u.push(y)}for(let m=0;m<i;m++)for(let y=0;y<t;y++){let S=u[m][y+1],v=u[m][y],A=u[m+1][y],b=u[m+1][y+1];(m!==0||r>0)&&p.push(S,v,b),(m!==i-1||l<Math.PI)&&p.push(v,A,b)}this.setIndex(p),this.setAttribute("position",new $e(g,3)),this.setAttribute("normal",new $e(M,3)),this.setAttribute("uv",new $e(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var zt=class n extends Et{constructor(e=1,t=.4,i=12,a=48,s=Math.PI*2,r=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:a,arc:s,thetaStart:r,thetaLength:o},i=Math.floor(i),a=Math.floor(a);let l=[],c=[],u=[],d=[],h=new O,p=new O,g=new O;for(let M=0;M<=i;M++){let f=r+M/i*o;for(let m=0;m<=a;m++){let y=m/a*s;p.x=(e+t*Math.cos(f))*Math.cos(y),p.y=(e+t*Math.cos(f))*Math.sin(y),p.z=t*Math.sin(f),c.push(p.x,p.y,p.z),h.x=e*Math.cos(y),h.y=e*Math.sin(y),g.subVectors(p,h).normalize(),u.push(g.x,g.y,g.z),d.push(m/a),d.push(M/i)}}for(let M=1;M<=i;M++)for(let f=1;f<=a;f++){let m=(a+1)*M+f-1,y=(a+1)*(M-1)+f-1,S=(a+1)*(M-1)+f,v=(a+1)*M+f;l.push(m,y,v),l.push(y,S,v)}this.setIndex(l),this.setAttribute("position",new $e(c,3)),this.setAttribute("normal",new $e(u,3)),this.setAttribute("uv",new $e(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var hr=class n extends Et{constructor(e=new tr(new O(-1,-1,0),new O(-1,1,0),new O(1,1,0)),t=64,i=1,a=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:a,closed:s};let r=e.computeFrenetFrames(t,s);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;let o=new O,l=new O,c=new xe,u=new O,d=[],h=[],p=[],g=[];M(),this.setIndex(g),this.setAttribute("position",new $e(d,3)),this.setAttribute("normal",new $e(h,3)),this.setAttribute("uv",new $e(p,2));function M(){for(let S=0;S<t;S++)f(S);f(s===!1?t:0),y(),m()}function f(S){u=e.getPointAt(S/t,u);let v=r.normals[S],A=r.binormals[S];for(let b=0;b<=a;b++){let T=b/a*Math.PI*2,x=Math.sin(T),E=-Math.cos(T);l.x=E*v.x+x*A.x,l.y=E*v.y+x*A.y,l.z=E*v.z+x*A.z,l.normalize(),h.push(l.x,l.y,l.z),o.x=u.x+i*l.x,o.y=u.y+i*l.y,o.z=u.z+i*l.z,d.push(o.x,o.y,o.z)}}function m(){for(let S=1;S<=t;S++)for(let v=1;v<=a;v++){let A=(a+1)*(S-1)+(v-1),b=(a+1)*S+(v-1),T=(a+1)*S+v,x=(a+1)*(S-1)+v;g.push(A,b,x),g.push(b,T,x)}}function y(){for(let S=0;S<=t;S++)for(let v=0;v<=a;v++)c.x=S/t,c.y=v/a,p.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new n(new Bo[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function ga(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let a=n[t][i];if(Uu(a))a.isRenderTargetTexture?(ot("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=a.clone();else if(Array.isArray(a))if(Uu(a[0])){let s=[];for(let r=0,o=a.length;r<o;r++)s[r]=a[r].clone();e[t][i]=s}else e[t][i]=a.slice();else e[t][i]=a}}return e}function _n(n){let e={};for(let t=0;t<n.length;t++){let i=ga(n[t]);for(let a in i)e[a]=i[a]}return e}function Uu(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Up(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function bh(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:St.workingColorSpace}var Ri={clone:ga,merge:_n},Op=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Bp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,kt=class extends fi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Op,this.fragmentShader=Bp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ga(e.uniforms),this.uniformsGroups=Up(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let a in this.uniforms){let r=this.uniforms[a].value;r&&r.isTexture?t.uniforms[a]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[a]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[a]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[a]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[a]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[a]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[a]={type:"m4",value:r.toArray()}:t.uniforms[a]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let a in this.extensions)this.extensions[a]===!0&&(i[a]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let a=e.uniforms[i];switch(this.uniforms[i]={},a.type){case"t":this.uniforms[i].value=t[a.value]||null;break;case"c":this.uniforms[i].value=new Le().setHex(a.value);break;case"v2":this.uniforms[i].value=new xe().fromArray(a.value);break;case"v3":this.uniforms[i].value=new O().fromArray(a.value);break;case"v4":this.uniforms[i].value=new Ht().fromArray(a.value);break;case"m3":this.uniforms[i].value=new ct().fromArray(a.value);break;case"m4":this.uniforms[i].value=new xt().fromArray(a.value);break;default:this.uniforms[i].value=a.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ts=class extends kt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Dt=class extends fi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Le(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=kl,this.normalScale=new xe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ut=class extends Dt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new xe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return _t(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Le(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Le(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Le(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var ns=class extends fi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=pd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ko=class extends fi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Oa(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function Hc(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var qi=class{constructor(e,t,i,a){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=a!==void 0?a:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,a=t[i],s=t[i-1];n:{e:{let r;t:{i:if(!(e<a)){for(let o=i+2;;){if(a===void 0){if(e<s)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=a,a=t[++i],e<a)break e}r=t.length;break t}if(!(e>=s)){let o=t[1];e<o&&(i=2,s=o);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(a=s,s=t[--i-1],e>=s)break e}r=i,i=0;break t}break n}for(;i<r;){let o=i+r>>>1;e<t[o]?r=o:i=o+1}if(a=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(a===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,a)}return this.interpolate_(i,s,e,a)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,a=this.valueSize,s=e*a;for(let r=0;r!==a;++r)t[r]=i[s+r];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Go=class extends qi{constructor(e,t,i,a){super(e,t,i,a),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:qc,endingEnd:qc}}intervalChanged_(e,t,i){let a=this.parameterPositions,s=e-2,r=e+1,o=a[s],l=a[r];if(o===void 0)switch(this.getSettings_().endingStart){case jc:s=e,o=2*t-i;break;case Yc:s=a.length-2,o=t+a[s]-a[s+1];break;default:s=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case jc:r=e,l=2*i-t;break;case Yc:r=1,l=i+a[1]-a[0];break;default:r=e-1,l=t}let c=(i-t)*.5,u=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=s*u,this._offsetNext=r*u}interpolate_(e,t,i,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,p=this._weightNext,g=(i-t)/(a-t),M=g*g,f=M*g,m=-h*f+2*h*M-h*g,y=(1+h)*f+(-1.5-2*h)*M+(-.5+h)*g+1,S=(-1-p)*f+(1.5+p)*M+.5*g,v=p*f-p*M;for(let A=0;A!==o;++A)s[A]=m*r[u+A]+y*r[c+A]+S*r[l+A]+v*r[d+A];return s}},Vo=class extends qi{constructor(e,t,i,a){super(e,t,i,a)}interpolate_(e,t,i,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=(i-t)/(a-t),d=1-u;for(let h=0;h!==o;++h)s[h]=r[c+h]*d+r[l+h]*u;return s}},Ho=class extends qi{constructor(e,t,i,a){super(e,t,i,a)}interpolate_(e){return this.copySampleValue_(e-1)}},Wo=class extends qi{interpolate_(e,t,i,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this.inTangents,d=this.outTangents;if(!u||!d){let g=(i-t)/(a-t),M=1-g;for(let f=0;f!==o;++f)s[f]=r[c+f]*M+r[l+f]*g;return s}let h=o*2,p=e-1;for(let g=0;g!==o;++g){let M=r[c+g],f=r[l+g],m=p*h+g*2,y=d[m],S=d[m+1],v=e*h+g*2,A=u[v],b=u[v+1],T=kp(i,t,y,A,a);s[g]=Ld(T,M,S,b,f)}return s}};function Ld(n,e,t,i,a){let s=1-n;return s*s*s*e+3*s*s*n*t+3*s*n*n*i+n*n*n*a}function zp(n,e,t,i,a){let s=1-n;return 3*s*s*(t-e)+6*s*n*(i-t)+3*n*n*(a-i)}function kp(n,e,t,i,a){let s=(n-e)/(a-e);for(let r=0;r<8;r++){let o=Ld(s,e,t,i,a)-n;if(Math.abs(o)<1e-10)break;let l=zp(s,e,t,i,a);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-o/l))}return s}var Pn=class{constructor(e,t,i,a){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Oa(t,this.TimeBufferType),this.values=Oa(i,this.ValueBufferType),this.setInterpolation(a||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Oa(e.times,Array),values:Oa(e.values,Array)};let a=e.getInterpolation();a!==e.DefaultInterpolation&&(i.interpolation=a),Hc(e.settings)&&(i.settings={inTangents:Oa(e.settings.inTangents,Array),outTangents:Oa(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Ho(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Vo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Go(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Wo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ns:t=this.InterpolantFactoryMethodDiscrete;break;case Do:t=this.InterpolantFactoryMethodLinear;break;case _o:t=this.InterpolantFactoryMethodSmooth;break;case Xc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return ot("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ns;case this.InterpolantFactoryMethodLinear:return Do;case this.InterpolantFactoryMethodSmooth:return _o;case this.InterpolantFactoryMethodBezier:return Xc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,a=t.length;i!==a;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,a=t.length;i!==a;++i)t[i]*=e;Hc(this.settings)&&(Ou(this.settings.inTangents,e),Ou(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,a=i.length,s=0,r=a-1;for(;s!==a&&i[s]<e;)++s;for(;r!==-1&&i[r]>t;)--r;if(++r,s!==0||r!==a){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=i.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(rt("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,a=this.values,s=i.length;s===0&&(rt("KeyframeTrack: Track is empty.",this),e=!1);let r=null;for(let o=0;o!==s;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){rt("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(r!==null&&r>l){rt("KeyframeTrack: Out of order keys.",this,o,l,r),e=!1;break}r=l}if(a!==void 0&&Vf(a))for(let o=0,l=a.length;o!==l;++o){let c=a[o];if(isNaN(c)){rt("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),a=this.getInterpolation()===_o,s=e.length-1,r=1;for(let o=1;o<s;++o){let l=!1,c=e[o],u=e[o+1];if(c!==u&&(o!==1||c!==e[0]))if(a)l=!0;else{let d=o*i,h=d-i,p=d+i;for(let g=0;g!==i;++g){let M=t[d+g];if(M!==t[h+g]||M!==t[p+g]){l=!0;break}}}if(l){if(o!==r){e[r]=e[o];let d=o*i,h=r*i;for(let p=0;p!==i;++p)t[h+p]=t[d+p]}++r}}if(s>0){e[r]=e[s];for(let o=s*i,l=r*i,c=0;c!==i;++c)t[l+c]=t[o+c];++r}return r!==e.length?(this.times=e.slice(0,r),this.values=t.slice(0,r*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,a=new i(this.name,e,t);return a.createInterpolant=this.createInterpolant,Hc(this.settings)&&(a.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),a}};function Ou(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}Pn.prototype.ValueTypeName="";Pn.prototype.TimeBufferType=Float32Array;Pn.prototype.ValueBufferType=Float32Array;Pn.prototype.DefaultInterpolation=Do;var ji=class extends Pn{constructor(e,t,i){super(e,t,i)}};ji.prototype.ValueTypeName="bool";ji.prototype.ValueBufferType=Array;ji.prototype.DefaultInterpolation=Ns;ji.prototype.InterpolantFactoryMethodLinear=void 0;ji.prototype.InterpolantFactoryMethodSmooth=void 0;var Xo=class extends Pn{constructor(e,t,i,a){super(e,t,i,a)}};Xo.prototype.ValueTypeName="color";var qo=class extends Pn{constructor(e,t,i,a){super(e,t,i,a)}};qo.prototype.ValueTypeName="number";var jo=class extends qi{constructor(e,t,i,a){super(e,t,i,a)}interpolate_(e,t,i,a){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=(i-t)/(a-t),c=e*o;for(let u=c+o;c!==u;c+=4)kn.slerpFlat(s,0,r,c-o,r,c,l);return s}},ur=class extends Pn{constructor(e,t,i,a){super(e,t,i,a)}InterpolantFactoryMethodLinear(e){return new jo(this.times,this.values,this.getValueSize(),e)}};ur.prototype.ValueTypeName="quaternion";ur.prototype.InterpolantFactoryMethodSmooth=void 0;var Yi=class extends Pn{constructor(e,t,i){super(e,t,i)}};Yi.prototype.ValueTypeName="string";Yi.prototype.ValueBufferType=Array;Yi.prototype.DefaultInterpolation=Ns;Yi.prototype.InterpolantFactoryMethodLinear=void 0;Yi.prototype.InterpolantFactoryMethodSmooth=void 0;var Yo=class extends Pn{constructor(e,t,i,a){super(e,t,i,a)}};Yo.prototype.ValueTypeName="vector";var Jo=class{constructor(e,t,i){let a=this,s=!1,r=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(u){o++,s===!1&&a.onStart!==void 0&&a.onStart(u,r,o),s=!0},this.itemEnd=function(u){r++,a.onProgress!==void 0&&a.onProgress(u,r,o),r===o&&(s=!1,a.onLoad!==void 0&&a.onLoad())},this.itemError=function(u){a.onError!==void 0&&a.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,d){return c.push(u,d),this},this.removeHandler=function(u){let d=c.indexOf(u);return d!==-1&&c.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=c.length;d<h;d+=2){let p=c[d],g=c[d+1];if(p.global&&(p.lastIndex=0),p.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Fd=new Jo,Zo=class{constructor(e){this.manager=e!==void 0?e:Fd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(a,s){i.load(e,a,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Zo.DEFAULT_MATERIAL_NAME="__DEFAULT";var ua=class extends Yt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Le(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ci=class extends ua{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Yt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Le(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Wc=new xt,Bu=new O,zu=new O,is=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xe(512,512),this.mapType=En,this.map=null,this.mapPass=null,this.matrix=new xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ja,this._frameExtents=new xe(1,1),this._viewportCount=1,this._viewports=[new Ht(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Bu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Bu),zu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(zu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,a){Wc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Wc,e.coordinateSystem,e.reversedDepth);let s=this._frameExtents,r=a?a.z/s.x:1,o=a?a.w/s.y:1,l=a?a.x/s.x:0,c=a?a.y/s.y:0;e.coordinateSystem===Ha||e.reversedDepth?t.set(.5*r,0,0,.5*r+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*r,0,0,.5*r+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Wc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},xo=new O,vo=new kn,ri=new O,dr=class extends Yt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new xt,this.projectionMatrix=new xt,this.projectionMatrixInverse=new xt,this.coordinateSystem=Zn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(xo,vo,ri),ri.x===1&&ri.y===1&&ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xo,vo,ri.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(xo,vo,ri),ri.x===1&&ri.y===1&&ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xo,vo,ri.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Vi=new O,ku=new xe,Gu=new xe,cn=class extends dr{constructor(e=50,t=1,i=.1,a=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=a,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ks*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(vc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ks*2*Math.atan(Math.tan(vc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Vi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Vi.x,Vi.y).multiplyScalar(-e/Vi.z),Vi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Vi.x,Vi.y).multiplyScalar(-e/Vi.z)}getViewSize(e,t){return this.getViewBounds(e,ku,Gu),t.subVectors(Gu,ku)}setViewOffset(e,t,i,a,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(vc*.5*this.fov)/this.zoom,i=2*t,a=this.aspect*i,s=-.5*a,r=this.view;if(this.view!==null&&this.view.enabled){let l=r.fullWidth,c=r.fullHeight;s+=r.offsetX*a/l,t-=r.offsetY*i/c,a*=r.width/l,i*=r.height/c}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+a,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Qc=class extends is{constructor(){super(new cn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=ks*2*e.angle*this.focus,a=this.mapSize.width/this.mapSize.height*this.aspect,s=e.distance||t.far;(i!==t.fov||a!==t.aspect||s!==t.far)&&(t.fov=i,t.aspect=a,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},fr=class extends ua{constructor(e,t,i=0,a=Math.PI/3,s=0,r=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Yt.DEFAULT_UP),this.updateMatrix(),this.target=new Yt,this.distance=i,this.angle=a,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new Qc}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},eh=class extends is{constructor(){super(new cn(90,1,.5,500)),this.isPointLightShadow=!0}},In=class extends ua{constructor(e,t,i=0,a=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=a,this.shadow=new eh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Ji=class extends dr{constructor(e=-1,t=1,i=1,a=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=a,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,a,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,a=(this.top+this.bottom)/2,s=i-e,r=i+e,o=a+t,l=a-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,r=s+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},th=class extends is{constructor(){super(new Ji(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ei=class extends ua{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Yt.DEFAULT_UP),this.updateMatrix(),this.target=new Yt,this.shadow=new th}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ba=-90,za=1,Ko=class extends Yt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let a=new cn(Ba,za,e,t);a.layers=this.layers,this.add(a);let s=new cn(Ba,za,e,t);s.layers=this.layers,this.add(s);let r=new cn(Ba,za,e,t);r.layers=this.layers,this.add(r);let o=new cn(Ba,za,e,t);o.layers=this.layers,this.add(o);let l=new cn(Ba,za,e,t);l.layers=this.layers,this.add(l);let c=new cn(Ba,za,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,a,s,r,o,l]=t;for(let c of t)this.remove(c);if(e===Zn)i.up.set(0,1,0),i.lookAt(1,0,0),a.up.set(0,1,0),a.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ha)i.up.set(0,-1,0),i.lookAt(-1,0,0),a.up.set(0,-1,0),a.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:a}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,r,o,l,c,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let M=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let f=!1;e.isWebGLRenderer===!0?f=e.state.buffers.depth.getReversed():f=e.reversedDepthBuffer,e.setRenderTarget(i,0,a),f&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,a),f&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,2,a),f&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,a),f&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,a),f&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.generateMipmaps=M,e.setRenderTarget(i,5,a),f&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,h,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},$o=class extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},pr=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Gp.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Gp(){this._document.hidden===!1&&this.reset()}var Sh="\\[\\]\\.:\\/",Vp=new RegExp("["+Sh+"]","g"),Eh="[^"+Sh+"]",Hp="[^"+Sh.replace("\\.","")+"]",Wp=/((?:WC+[\/:])*)/.source.replace("WC",Eh),Xp=/(WCOD+)?/.source.replace("WCOD",Hp),qp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Eh),jp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Eh),Yp=new RegExp("^"+Wp+Xp+qp+jp+"$"),Jp=["material","materials","bones","map"],nh=class{constructor(e,t,i){let a=i||Vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,a)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,a=this._bindings[i];a!==void 0&&a.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let a=this._targetGroup.nCachedObjects_,s=i.length;a!==s;++a)i[a].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Vt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Vp,"")}static parseTrackName(e){let t=Yp.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},a=i.nodeName&&i.nodeName.lastIndexOf(".");if(a!==void 0&&a!==-1){let s=i.nodeName.substring(a+1);Jp.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,a),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},a=i(e.children);if(a)return a}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let a=0,s=i.length;a!==s;++a)e[t++]=i[a]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let a=0,s=i.length;a!==s;++a)i[a]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let a=0,s=i.length;a!==s;++a)i[a]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let a=0,s=i.length;a!==s;++a)i[a]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,a=t.propertyName,s=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ot("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){rt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){rt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){rt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){rt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){rt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){rt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){rt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let r=e[a];if(r===void 0){let c=t.nodeName;rt("PropertyBinding: Trying to update property for track: "+c+"."+a+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(a==="morphTargetInfluences"){if(!e.geometry){rt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){rt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(l=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=a;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Vt.Composite=nh;Vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Vt.prototype.GetterByBindingType=[Vt.prototype._getValue_direct,Vt.prototype._getValue_array,Vt.prototype._getValue_arrayElement,Vt.prototype._getValue_toArray];Vt.prototype.SetterByBindingTypeAndVersioning=[[Vt.prototype._setValue_direct,Vt.prototype._setValue_direct_setNeedsUpdate,Vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_array,Vt.prototype._setValue_array_setNeedsUpdate,Vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_arrayElement,Vt.prototype._setValue_arrayElement_setNeedsUpdate,Vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_fromArray,Vt.prototype._setValue_fromArray_setNeedsUpdate,Vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var A_=new Float32Array(1);var Vu=new xt,mr=class{constructor(e,t,i=0,a=1/0){this.ray=new Ya(e,t),this.near=i,this.far=a,this.camera=null,this.layers=new qa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):rt("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Vu.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Vu),this}intersectObject(e,t=!0,i=[]){return ih(e,this,i,t),i.sort(Hu),i}intersectObjects(e,t=!0,i=[]){for(let a=0,s=e.length;a<s;a++)ih(e[a],this,i,t);return i.sort(Hu),i}};function Hu(n,e){return n.distance-e.distance}function ih(n,e,t,i){let a=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(a=!1),a===!0&&i===!0){let s=n.children;for(let r=0,o=s.length;r<o;r++)ih(s[r],e,t,!0)}}var Rh=class Rh{constructor(e,t,i,a){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,a)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,a){let s=this.elements;return s[0]=e,s[2]=t,s[1]=i,s[3]=a,this}};Rh.prototype.isMatrix2=!0;var ah=Rh;function wh(n,e,t,i){let a=Zp(i);switch(t){case gh:return n*e;case rl:return n*e/a.components*a.byteLength;case ol:return n*e/a.components*a.byteLength;case ea:return n*e*2/a.components*a.byteLength;case ll:return n*e*2/a.components*a.byteLength;case xh:return n*e*3/a.components*a.byteLength;case Hn:return n*e*4/a.components*a.byteLength;case cl:return n*e*4/a.components*a.byteLength;case Er:case wr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ar:case Tr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ul:case fl:return Math.max(n,16)*Math.max(e,8)/4;case hl:case dl:return Math.max(n,8)*Math.max(e,8)/2;case pl:case ml:case xl:case vl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case gl:case Cr:case _l:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case yl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ml:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case bl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Sl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case El:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case wl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Al:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Tl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Cl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Dl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Rl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Pl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Il:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Ll:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Fl:case Nl:case Ul:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ol:case Bl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Dr:case zl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Zp(n){switch(n){case En:case dh:return{byteLength:1,components:1};case rs:case fh:case nn:return{byteLength:2,components:1};case al:case sl:return{byteLength:2,components:4};case ni:case il:case Vn:return{byteLength:4,components:1};case ph:case mh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?ot("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function nf(){let n=null,e=!1,t=null,i=null;function a(s,r){i=n.requestAnimationFrame(a),t(s,r)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(a),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function $p(n){let e=new WeakMap;function t(o,l){let c=o.array,u=o.usage,d=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,u),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,c){let u=l.array,d=l.updateRanges;if(n.bindBuffer(c,o),d.length===0)n.bufferSubData(c,0,u);else{d.sort((p,g)=>p.start-g.start);let h=0;for(let p=1;p<d.length;p++){let g=d[h],M=d[p];M.start<=g.start+g.count+1?g.count=Math.max(g.count,M.start+M.count-g.start):(++h,d[h]=M)}d.length=h+1;for(let p=0,g=d.length;p<g;p++){let M=d[p];n.bufferSubData(c,M.start*u.BYTES_PER_ELEMENT,u,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function a(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:a,remove:s,update:r}}var Qp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,em=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,tm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,nm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,im=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,am=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,sm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,rm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,om=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,lm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,hm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,um=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,dm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,fm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_m=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ym=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Mm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,bm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Sm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Em=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,wm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Am=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Tm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Cm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Dm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Pm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Im=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Lm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Fm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Um=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Om=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Bm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,zm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,km=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Gm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Wm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Xm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,qm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,jm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ym=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Jm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Km=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,$m=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Qm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,e0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,t0=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,n0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,i0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,a0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,s0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,r0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,o0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,l0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,c0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,h0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,u0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,d0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,f0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,p0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,m0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,g0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,x0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,v0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,_0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,y0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,M0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,b0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,S0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,E0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,w0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,A0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,T0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,C0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,D0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,R0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,P0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,I0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,L0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,F0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,N0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,U0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,O0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,B0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,z0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,k0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,G0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,V0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,H0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,W0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,X0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,q0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,j0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Y0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,J0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,K0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Q0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,eg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ng=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ig=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ag=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,rg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,og=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,lg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,hg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ug=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,dg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,fg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,pg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,vg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_g=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,yg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Mg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Eg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ag=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Cg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Dg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Rg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Pg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ig=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,vt={alphahash_fragment:Qp,alphahash_pars_fragment:em,alphamap_fragment:tm,alphamap_pars_fragment:nm,alphatest_fragment:im,alphatest_pars_fragment:am,aomap_fragment:sm,aomap_pars_fragment:rm,batching_pars_vertex:om,batching_vertex:lm,begin_vertex:cm,beginnormal_vertex:hm,bsdfs:um,iridescence_fragment:dm,bumpmap_pars_fragment:fm,clipping_planes_fragment:pm,clipping_planes_pars_fragment:mm,clipping_planes_pars_vertex:gm,clipping_planes_vertex:xm,color_fragment:vm,color_pars_fragment:_m,color_pars_vertex:ym,color_vertex:Mm,common:bm,cube_uv_reflection_fragment:Sm,defaultnormal_vertex:Em,displacementmap_pars_vertex:wm,displacementmap_vertex:Am,emissivemap_fragment:Tm,emissivemap_pars_fragment:Cm,colorspace_fragment:Dm,colorspace_pars_fragment:Rm,envmap_fragment:Pm,envmap_common_pars_fragment:Im,envmap_pars_fragment:Lm,envmap_pars_vertex:Fm,envmap_physical_pars_fragment:Xm,envmap_vertex:Nm,fog_vertex:Um,fog_pars_vertex:Om,fog_fragment:Bm,fog_pars_fragment:zm,gradientmap_pars_fragment:km,lightmap_pars_fragment:Gm,lights_lambert_fragment:Vm,lights_lambert_pars_fragment:Hm,lights_pars_begin:Wm,lights_toon_fragment:qm,lights_toon_pars_fragment:jm,lights_phong_fragment:Ym,lights_phong_pars_fragment:Jm,lights_physical_fragment:Zm,lights_physical_pars_fragment:Km,lights_fragment_begin:$m,lights_fragment_maps:Qm,lights_fragment_end:e0,lightprobes_pars_fragment:t0,logdepthbuf_fragment:n0,logdepthbuf_pars_fragment:i0,logdepthbuf_pars_vertex:a0,logdepthbuf_vertex:s0,map_fragment:r0,map_pars_fragment:o0,map_particle_fragment:l0,map_particle_pars_fragment:c0,metalnessmap_fragment:h0,metalnessmap_pars_fragment:u0,morphinstance_vertex:d0,morphcolor_vertex:f0,morphnormal_vertex:p0,morphtarget_pars_vertex:m0,morphtarget_vertex:g0,normal_fragment_begin:x0,normal_fragment_maps:v0,normal_pars_fragment:_0,normal_pars_vertex:y0,normal_vertex:M0,normalmap_pars_fragment:b0,clearcoat_normal_fragment_begin:S0,clearcoat_normal_fragment_maps:E0,clearcoat_pars_fragment:w0,iridescence_pars_fragment:A0,opaque_fragment:T0,packing:C0,premultiplied_alpha_fragment:D0,project_vertex:R0,dithering_fragment:P0,dithering_pars_fragment:I0,roughnessmap_fragment:L0,roughnessmap_pars_fragment:F0,shadowmap_pars_fragment:N0,shadowmap_pars_vertex:U0,shadowmap_vertex:O0,shadowmask_pars_fragment:B0,skinbase_vertex:z0,skinning_pars_vertex:k0,skinning_vertex:G0,skinnormal_vertex:V0,specularmap_fragment:H0,specularmap_pars_fragment:W0,tonemapping_fragment:X0,tonemapping_pars_fragment:q0,transmission_fragment:j0,transmission_pars_fragment:Y0,uv_pars_fragment:J0,uv_pars_vertex:Z0,uv_vertex:K0,worldpos_vertex:$0,background_vert:Q0,background_frag:eg,backgroundCube_vert:tg,backgroundCube_frag:ng,cube_vert:ig,cube_frag:ag,depth_vert:sg,depth_frag:rg,distance_vert:og,distance_frag:lg,equirect_vert:cg,equirect_frag:hg,linedashed_vert:ug,linedashed_frag:dg,meshbasic_vert:fg,meshbasic_frag:pg,meshlambert_vert:mg,meshlambert_frag:gg,meshmatcap_vert:xg,meshmatcap_frag:vg,meshnormal_vert:_g,meshnormal_frag:yg,meshphong_vert:Mg,meshphong_frag:bg,meshphysical_vert:Sg,meshphysical_frag:Eg,meshtoon_vert:wg,meshtoon_frag:Ag,points_vert:Tg,points_frag:Cg,shadow_vert:Dg,shadow_frag:Rg,sprite_vert:Pg,sprite_frag:Ig},ke={common:{diffuse:{value:new Le(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ct},alphaMap:{value:null},alphaMapTransform:{value:new ct},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ct}},envmap:{envMap:{value:null},envMapRotation:{value:new ct},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ct}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ct}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ct},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ct},normalScale:{value:new xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ct},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ct}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ct}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ct}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Le(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new O},probesMax:{value:new O},probesResolution:{value:new O}},points:{diffuse:{value:new Le(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ct},alphaTest:{value:0},uvTransform:{value:new ct}},sprite:{diffuse:{value:new Le(16777215)},opacity:{value:1},center:{value:new xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ct},alphaMap:{value:null},alphaMapTransform:{value:new ct},alphaTest:{value:0}}},gi={basic:{uniforms:_n([ke.common,ke.specularmap,ke.envmap,ke.aomap,ke.lightmap,ke.fog]),vertexShader:vt.meshbasic_vert,fragmentShader:vt.meshbasic_frag},lambert:{uniforms:_n([ke.common,ke.specularmap,ke.envmap,ke.aomap,ke.lightmap,ke.emissivemap,ke.bumpmap,ke.normalmap,ke.displacementmap,ke.fog,ke.lights,{emissive:{value:new Le(0)},envMapIntensity:{value:1}}]),vertexShader:vt.meshlambert_vert,fragmentShader:vt.meshlambert_frag},phong:{uniforms:_n([ke.common,ke.specularmap,ke.envmap,ke.aomap,ke.lightmap,ke.emissivemap,ke.bumpmap,ke.normalmap,ke.displacementmap,ke.fog,ke.lights,{emissive:{value:new Le(0)},specular:{value:new Le(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:vt.meshphong_vert,fragmentShader:vt.meshphong_frag},standard:{uniforms:_n([ke.common,ke.envmap,ke.aomap,ke.lightmap,ke.emissivemap,ke.bumpmap,ke.normalmap,ke.displacementmap,ke.roughnessmap,ke.metalnessmap,ke.fog,ke.lights,{emissive:{value:new Le(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:vt.meshphysical_vert,fragmentShader:vt.meshphysical_frag},toon:{uniforms:_n([ke.common,ke.aomap,ke.lightmap,ke.emissivemap,ke.bumpmap,ke.normalmap,ke.displacementmap,ke.gradientmap,ke.fog,ke.lights,{emissive:{value:new Le(0)}}]),vertexShader:vt.meshtoon_vert,fragmentShader:vt.meshtoon_frag},matcap:{uniforms:_n([ke.common,ke.bumpmap,ke.normalmap,ke.displacementmap,ke.fog,{matcap:{value:null}}]),vertexShader:vt.meshmatcap_vert,fragmentShader:vt.meshmatcap_frag},points:{uniforms:_n([ke.points,ke.fog]),vertexShader:vt.points_vert,fragmentShader:vt.points_frag},dashed:{uniforms:_n([ke.common,ke.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:vt.linedashed_vert,fragmentShader:vt.linedashed_frag},depth:{uniforms:_n([ke.common,ke.displacementmap]),vertexShader:vt.depth_vert,fragmentShader:vt.depth_frag},normal:{uniforms:_n([ke.common,ke.bumpmap,ke.normalmap,ke.displacementmap,{opacity:{value:1}}]),vertexShader:vt.meshnormal_vert,fragmentShader:vt.meshnormal_frag},sprite:{uniforms:_n([ke.sprite,ke.fog]),vertexShader:vt.sprite_vert,fragmentShader:vt.sprite_frag},background:{uniforms:{uvTransform:{value:new ct},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:vt.background_vert,fragmentShader:vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ct}},vertexShader:vt.backgroundCube_vert,fragmentShader:vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:vt.cube_vert,fragmentShader:vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:vt.equirect_vert,fragmentShader:vt.equirect_frag},distance:{uniforms:_n([ke.common,ke.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:vt.distance_vert,fragmentShader:vt.distance_frag},shadow:{uniforms:_n([ke.lights,ke.fog,{color:{value:new Le(0)},opacity:{value:1}}]),vertexShader:vt.shadow_vert,fragmentShader:vt.shadow_frag}};gi.physical={uniforms:_n([gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ct},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ct},clearcoatNormalScale:{value:new xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ct},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ct},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ct},sheen:{value:0},sheenColor:{value:new Le(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ct},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ct},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ct},transmissionSamplerSize:{value:new xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ct},attenuationDistance:{value:0},attenuationColor:{value:new Le(0)},specularColor:{value:new Le(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ct},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ct},anisotropyVector:{value:new xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ct}}]),vertexShader:vt.meshphysical_vert,fragmentShader:vt.meshphysical_frag};var Hl={r:0,b:0,g:0},Lg=new xt,af=new ct;af.set(-1,0,0,0,1,0,0,0,1);function Fg(n,e,t,i,a,s){let r=new Le(0),o=a===!0?0:1,l,c,u=null,d=0,h=null;function p(y){let S=y.isScene===!0?y.background:null;if(S&&S.isTexture){let v=y.backgroundBlurriness>0;S=e.get(S,v)}return S}function g(y){let S=!1,v=p(y);v===null?f(r,o):v&&v.isColor&&(f(v,1),S=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,s):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||S)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(y,S){let v=p(S);v&&(v.isCubeTexture||v.mapping===br)?(c===void 0&&(c=new yt(new Rt(1,1,1),new kt({name:"BackgroundCubeMaterial",uniforms:ga(gi.backgroundCube.uniforms),vertexShader:gi.backgroundCube.vertexShader,fragmentShader:gi.backgroundCube.fragmentShader,side:Zt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,b,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Lg.makeRotationFromEuler(S.backgroundRotation)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(af),c.material.toneMapped=St.getTransfer(v.colorSpace)!==Pt,(u!==v||d!==v.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,u=v,d=v.version,h=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new yt(new Jt(2,2),new kt({name:"BackgroundMaterial",uniforms:ga(gi.background.uniforms),vertexShader:gi.background.vertexShader,fragmentShader:gi.background.fragmentShader,side:Zi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=St.getTransfer(v.colorSpace)!==Pt,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=v,d=v.version,h=n.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function f(y,S){y.getRGB(Hl,bh(n)),t.buffers.color.setClear(Hl.r,Hl.g,Hl.b,S,s)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return r},setClearColor:function(y,S=1){r.set(y),o=S,f(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,f(r,o)},render:g,addToRenderList:M,dispose:m}}function Ng(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},a=h(null),s=a,r=!1;function o(R,N,L,P,k){let Y=!1,U=d(R,P,L,N);s!==U&&(s=U,c(s.object)),Y=p(R,P,L,k),Y&&g(R,P,L,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(Y||r)&&(r=!1,v(R,N,L,P),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return n.createVertexArray()}function c(R){return n.bindVertexArray(R)}function u(R){return n.deleteVertexArray(R)}function d(R,N,L,P){let k=P.wireframe===!0,Y=i[N.id];Y===void 0&&(Y={},i[N.id]=Y);let U=R.isInstancedMesh===!0?R.id:0,V=Y[U];V===void 0&&(V={},Y[U]=V);let z=V[L.id];z===void 0&&(z={},V[L.id]=z);let q=z[k];return q===void 0&&(q=h(l()),z[k]=q),q}function h(R){let N=[],L=[],P=[];for(let k=0;k<t;k++)N[k]=0,L[k]=0,P[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:L,attributeDivisors:P,object:R,attributes:{},index:null}}function p(R,N,L,P){let k=s.attributes,Y=N.attributes,U=0,V=L.getAttributes();for(let z in V)if(V[z].location>=0){let j=k[z],ee=Y[z];if(ee===void 0&&(z==="instanceMatrix"&&R.instanceMatrix&&(ee=R.instanceMatrix),z==="instanceColor"&&R.instanceColor&&(ee=R.instanceColor)),j===void 0||j.attribute!==ee||ee&&j.data!==ee.data)return!0;U++}return s.attributesNum!==U||s.index!==P}function g(R,N,L,P){let k={},Y=N.attributes,U=0,V=L.getAttributes();for(let z in V)if(V[z].location>=0){let j=Y[z];j===void 0&&(z==="instanceMatrix"&&R.instanceMatrix&&(j=R.instanceMatrix),z==="instanceColor"&&R.instanceColor&&(j=R.instanceColor));let ee={};ee.attribute=j,j&&j.data&&(ee.data=j.data),k[z]=ee,U++}s.attributes=k,s.attributesNum=U,s.index=P}function M(){let R=s.newAttributes;for(let N=0,L=R.length;N<L;N++)R[N]=0}function f(R){m(R,0)}function m(R,N){let L=s.newAttributes,P=s.enabledAttributes,k=s.attributeDivisors;L[R]=1,P[R]===0&&(n.enableVertexAttribArray(R),P[R]=1),k[R]!==N&&(n.vertexAttribDivisor(R,N),k[R]=N)}function y(){let R=s.newAttributes,N=s.enabledAttributes;for(let L=0,P=N.length;L<P;L++)N[L]!==R[L]&&(n.disableVertexAttribArray(L),N[L]=0)}function S(R,N,L,P,k,Y,U){U===!0?n.vertexAttribIPointer(R,N,L,k,Y):n.vertexAttribPointer(R,N,L,P,k,Y)}function v(R,N,L,P){M();let k=P.attributes,Y=L.getAttributes(),U=N.defaultAttributeValues;for(let V in Y){let z=Y[V];if(z.location>=0){let q=k[V];if(q===void 0&&(V==="instanceMatrix"&&R.instanceMatrix&&(q=R.instanceMatrix),V==="instanceColor"&&R.instanceColor&&(q=R.instanceColor)),q!==void 0){let j=q.normalized,ee=q.itemSize,fe=e.get(q);if(fe===void 0)continue;let Ne=fe.buffer,Xe=fe.type,at=fe.bytesPerElement,X=Xe===n.INT||Xe===n.UNSIGNED_INT||q.gpuType===il;if(q.isInterleavedBufferAttribute){let ie=q.data,Se=ie.stride,Ye=q.offset;if(ie.isInstancedInterleavedBuffer){for(let be=0;be<z.locationSize;be++)m(z.location+be,ie.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let be=0;be<z.locationSize;be++)f(z.location+be);n.bindBuffer(n.ARRAY_BUFFER,Ne);for(let be=0;be<z.locationSize;be++)S(z.location+be,ee/z.locationSize,Xe,j,Se*at,(Ye+ee/z.locationSize*be)*at,X)}else{if(q.isInstancedBufferAttribute){for(let ie=0;ie<z.locationSize;ie++)m(z.location+ie,q.meshPerAttribute);R.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let ie=0;ie<z.locationSize;ie++)f(z.location+ie);n.bindBuffer(n.ARRAY_BUFFER,Ne);for(let ie=0;ie<z.locationSize;ie++)S(z.location+ie,ee/z.locationSize,Xe,j,ee*at,ee/z.locationSize*ie*at,X)}}else if(U!==void 0){let j=U[V];if(j!==void 0)switch(j.length){case 2:n.vertexAttrib2fv(z.location,j);break;case 3:n.vertexAttrib3fv(z.location,j);break;case 4:n.vertexAttrib4fv(z.location,j);break;default:n.vertexAttrib1fv(z.location,j)}}}}y()}function A(){E();for(let R in i){let N=i[R];for(let L in N){let P=N[L];for(let k in P){let Y=P[k];for(let U in Y)u(Y[U].object),delete Y[U];delete P[k]}}delete i[R]}}function b(R){if(i[R.id]===void 0)return;let N=i[R.id];for(let L in N){let P=N[L];for(let k in P){let Y=P[k];for(let U in Y)u(Y[U].object),delete Y[U];delete P[k]}}delete i[R.id]}function T(R){for(let N in i){let L=i[N];for(let P in L){let k=L[P];if(k[R.id]===void 0)continue;let Y=k[R.id];for(let U in Y)u(Y[U].object),delete Y[U];delete k[R.id]}}}function x(R){for(let N in i){let L=i[N],P=R.isInstancedMesh===!0?R.id:0,k=L[P];if(k!==void 0){for(let Y in k){let U=k[Y];for(let V in U)u(U[V].object),delete U[V];delete k[Y]}delete L[P],Object.keys(L).length===0&&delete i[N]}}}function E(){C(),r=!0,s!==a&&(s=a,c(s.object))}function C(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:o,reset:E,resetDefaultState:C,dispose:A,releaseStatesOfGeometry:b,releaseStatesOfObject:x,releaseStatesOfProgram:T,initAttributes:M,enableAttribute:f,disableUnusedAttributes:y}}function Ug(n,e,t){let i;function a(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function r(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let h=0;for(let p=0;p<u;p++)h+=c[p];t.update(h,i,1)}this.setMode=a,this.render=s,this.renderInstances=r,this.renderMultiDraw=o}function Og(n,e,t,i){let a;function s(){if(a!==void 0)return a;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");a=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function r(T){return!(T!==Hn&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){let x=T===nn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==En&&T!==Vn&&!x&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(ot("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=t.logarithmicDepthBuffer===!0,h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&h===!1&&ot("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=n.getParameter(n.MAX_TEXTURE_SIZE),f=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),S=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),b=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:p,maxVertexTextures:g,maxTextureSize:M,maxCubemapSize:f,maxAttributes:m,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:v,maxSamples:A,samples:b}}function Bg(n){let e=this,t=null,i=0,a=!1,s=!1,r=new Jn,o=new ct,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let p=d.length!==0||h||i!==0||a;return a=h,i=d.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,p){let g=d.clippingPlanes,M=d.clipIntersection,f=d.clipShadows,m=n.get(d);if(!a||g===null||g.length===0||s&&!f)s?u(null):c();else{let y=s?0:i,S=y*4,v=m.clippingState||null;l.value=v,v=u(g,h,S,p);for(let A=0;A!==S;++A)v[A]=t[A];m.clippingState=v,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,h,p,g){let M=d!==null?d.length:0,f=null;if(M!==0){if(f=l.value,g!==!0||f===null){let m=p+M*4,y=h.matrixWorldInverse;o.getNormalMatrix(y),(f===null||f.length<m)&&(f=new Float32Array(m));for(let S=0,v=p;S!==M;++S,v+=4)r.copy(d[S]).applyMatrix4(y,o),r.normal.toArray(f,v),f[v+3]=r.constant}l.value=f,l.needsUpdate=!0}return e.numPlanes=M,e.numIntersection=0,f}}var cs=4,zg=6,kg=20,Gg=256,Rr=new Ji,Nd=new Le,Ph=null,Ih=0,Lh=0,Fh=!1,Vg=new O,xa=new O,us=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,a=100,s={}){let{size:r=256,position:o=Vg}=s;Ph=this._renderer.getRenderTarget(),Ih=this._renderer.getActiveCubeFace(),Lh=this._renderer.getActiveMipmapLevel(),Fh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,a,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Bd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Od(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ph,Ih,Lh),this._renderer.xr.enabled=Fh,e.scissorTest=!1,ls(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ki||e.mapping===ma?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ph=this._renderer.getRenderTarget(),Ih=this._renderer.getActiveCubeFace(),Lh=this._renderer.getActiveMipmapLevel(),Fh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:dn,minFilter:dn,generateMipmaps:!1,type:nn,format:Hn,colorSpace:Us,depthBuffer:!1},a=Ud(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ud(e,t,i);let{_lodMax:s}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Hg(s)),this._blurMaterial=Xg(s,e,t),this._ggxMaterial=Wg(s,e,t)}return a}_compileMaterial(e){let t=new yt(new Et,e);this._renderer.compile(t,Rr)}_sceneToCubeUV(e,t,i,a,s){let l=new cn(90,1,t,i),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,p=d.toneMapping;d.getClearColor(Nd),d.toneMapping=ti,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(a),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new yt(new Rt,new Lt({name:"PMREM.Background",side:Zt,depthWrite:!1,depthTest:!1})));let M=this._backgroundBox,f=M.material,m=!1,y=e.background;y?y.isColor&&(f.color.copy(y),e.background=null,m=!0):(f.color.copy(Nd),m=!0);for(let S=0;S<6;S++){let v=S%3;v===0?(l.up.set(0,c[S],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+u[S],s.y,s.z)):v===1?(l.up.set(0,0,c[S]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+u[S],s.z)):(l.up.set(0,c[S],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+u[S]));let A=this._cubeSize;ls(a,v*A,S>2?A:0,A,A),d.setRenderTarget(a),m&&d.render(M,l),d.render(e,l)}d.toneMapping=p,d.autoClear=h,e.background=y}_textureToCubeUV(e,t){let i=this._renderer,a=e.mapping===Ki||e.mapping===ma;a?(this._cubemapMaterial===null&&(this._cubemapMaterial=Bd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Od());let s=a?this._cubemapMaterial:this._equirectMaterial,r=this._lodMeshes[0];r.material=s;let o=s.uniforms;o.envMap.value=e;let l=this._cubeSize;ls(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(r,Rr)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let a=this._lodMeshes.length;for(let s=1;s<a;s++)this._applyGGXFilter(e,s-1,s);t.autoClear=i}_applyGGXFilter(e,t,i){let a=this._renderer,s=this._pingPongRenderTarget,r=this._ggxMaterial,o=this._lodMeshes[i];o.material=r;let l=r.uniforms,c=i/(this._lodMeshes.length-1),u=t/(this._lodMeshes.length-1),d=Math.sqrt(c*c-u*u),h=c*1.25,p=d*h,{_lodMax:g}=this,M=this._sizeLods[i],f=3*M*(i>g-cs?i-g+cs:0),m=4*(this._cubeSize-M);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=g-t,ls(s,f,m,3*M,2*M),a.setRenderTarget(s),a.render(o,Rr),l.envMap.value=s.texture,l.roughness.value=0,l.mipInt.value=g-i,ls(e,f,m,3*M,2*M),a.setRenderTarget(e),a.render(o,Rr)}_blur(e,t,i,a){let s=this._pingPongRenderTarget,r=Math.min(a,Math.PI)/Math.SQRT2;this._blurPass(e,s,t,i,r),this._blurPass(s,e,i,i,r)}_blurPass(e,t,i,a,s){let r=this._renderer,o=this._blurMaterial,l=this._lodMeshes[a];l.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=s,c.mipInt.value=this._lodMax-i;let u=this._sizeLods[a],d=3*u*(a>this._lodMax-cs?a-this._lodMax+cs:0),h=4*(this._cubeSize-u);ls(t,d,h,3*u,2*u),r.setRenderTarget(t),r.render(l,Rr)}};function Hg(n){let e=[],t=[],i=n,a=n-cs+1+zg;for(let s=0;s<a;s++){let r=Math.pow(2,i);e.push(r);let o=1/(r-2),l=-o,c=1+o,u=[l,l,c,l,c,c,l,l,c,c,l,c],d=6,h=6,p=3,g=new Float32Array(p*h*d),M=new Float32Array(p*h*d);for(let m=0;m<d;m++){let y=m%3*2/3-1,S=m>2?0:-1,v=[y,S,0,y+2/3,S,0,y+2/3,S+1,0,y,S,0,y+2/3,S+1,0,y,S+1,0];g.set(v,p*h*m);for(let A=0;A<h;A++){let b=u[A*2]*2-1,T=u[A*2+1]*2-1;m===0?xa.set(1,T,b):m===1?xa.set(-b,1,-T):m===2?xa.set(-b,T,1):m===3?xa.set(-1,T,-b):m===4?xa.set(-b,-1,T):xa.set(b,T,-1),xa.toArray(M,(m*h+A)*p)}}let f=new Et;f.setAttribute("position",new Sn(g,p)),f.setAttribute("outputDirection",new Sn(M,p)),t.push(new yt(f,null)),i>cs&&i--}return{lodMeshes:t,sizeLods:e}}function Ud(n,e,t){let i=new qt(n,e,t);return i.texture.mapping=br,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ls(n,e,t,i,a){n.viewport.set(e,t,i,a),n.scissor.set(e,t,i,a)}function Wg(n,e,t){return new kt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Gg,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:jl(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Gn,depthTest:!1,depthWrite:!1})}function Xg(n,e,t){return new kt({name:"SphericalGaussianBlur",defines:{SAMPLES:kg,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:jl(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:Gn,depthTest:!1,depthWrite:!1})}function Od(){return new kt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:jl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Gn,depthTest:!1,depthWrite:!1})}function Bd(){return new kt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:jl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Gn,depthTest:!1,depthWrite:!1})}function jl(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Xl=class extends qt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},a=[i,i,i,i,i,i];this.texture=new js(a),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},a=new Rt(5,5,5),s=new kt({name:"CubemapFromEquirect",uniforms:ga(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Zt,blending:Gn});s.uniforms.tEquirect.value=t;let r=new yt(a,s),o=t.minFilter;return t.minFilter===$i&&(t.minFilter=dn),new Ko(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,i=!0,a=!0){let s=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,i,a);e.setRenderTarget(s)}};function qg(n){let e=new WeakMap,t=new WeakMap,i=null;function a(h,p=!1){return h==null?null:p?r(h):s(h)}function s(h){if(h&&h.isTexture){let p=h.mapping;if(p===el||p===tl)if(e.has(h)){let g=e.get(h).texture;return o(g,h.mapping)}else{let g=h.image;if(g&&g.height>0){let M=new Xl(g.height);return M.fromEquirectangularTexture(n,h),e.set(h,M),h.addEventListener("dispose",c),o(M.texture,h.mapping)}else return null}}return h}function r(h){if(h&&h.isTexture){let p=h.mapping,g=p===el||p===tl,M=p===Ki||p===ma;if(g||M){let f=t.get(h),m=f!==void 0?f.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==m)return i===null&&(i=new us(n)),f=g?i.fromEquirectangular(h,f):i.fromCubemap(h,f),f.texture.pmremVersion=h.pmremVersion,t.set(h,f),f.texture;if(f!==void 0)return f.texture;{let y=h.image;return g&&y&&y.height>0||M&&y&&l(y)?(i===null&&(i=new us(n)),f=g?i.fromEquirectangular(h):i.fromCubemap(h),f.texture.pmremVersion=h.pmremVersion,t.set(h,f),h.addEventListener("dispose",u),f.texture):null}}}return h}function o(h,p){return p===el?h.mapping=Ki:p===tl&&(h.mapping=ma),h}function l(h){let p=0,g=6;for(let M=0;M<g;M++)h[M]!==void 0&&p++;return p===g}function c(h){let p=h.target;p.removeEventListener("dispose",c);let g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function u(h){let p=h.target;p.removeEventListener("dispose",u);let g=t.get(p);g!==void 0&&(t.delete(p),g.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:a,dispose:d}}function jg(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let a=n.getExtension(i);return e[i]=a,a}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let a=t(i);return a===null&&ca("WebGLRenderer: "+i+" extension not supported."),a}}}function Yg(n,e,t,i){let a={},s=new WeakMap;function r(d){let h=d.target;h.index!==null&&e.remove(h.index);for(let g in h.attributes)e.remove(h.attributes[g]);h.removeEventListener("dispose",r),delete a[h.id];let p=s.get(h);p&&(e.remove(p),s.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function o(d,h){return a[h.id]===!0||(h.addEventListener("dispose",r),a[h.id]=!0,t.memory.geometries++),h}function l(d){let h=d.attributes;for(let p in h)e.update(h[p],n.ARRAY_BUFFER)}function c(d){let h=[],p=d.index,g=d.attributes.position,M=0;if(g===void 0)return;if(p!==null){let y=p.array;M=p.version;for(let S=0,v=y.length;S<v;S+=3){let A=y[S+0],b=y[S+1],T=y[S+2];h.push(A,b,b,T,T,A)}}else{let y=g.array;M=g.version;for(let S=0,v=y.length/3-1;S<v;S+=3){let A=S+0,b=S+1,T=S+2;h.push(A,b,b,T,T,A)}}let f=new(g.count>=65535?Hs:Vs)(h,1);f.version=M;let m=s.get(d);m&&e.remove(m),s.set(d,f)}function u(d){let h=s.get(d);if(h){let p=d.index;p!==null&&h.version<p.version&&c(d)}else c(d);return s.get(d)}return{get:o,update:l,getWireframeAttribute:u}}function Jg(n,e,t){let i;function a(d){i=d}let s,r;function o(d){s=d.type,r=d.bytesPerElement}function l(d,h){n.drawElements(i,h,s,d*r),t.update(h,i,1)}function c(d,h,p){p!==0&&(n.drawElementsInstanced(i,h,s,d*r,p),t.update(h,i,p))}function u(d,h,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,s,d,0,p);let M=0;for(let f=0;f<p;f++)M+=h[f];t.update(M,i,1)}this.setMode=a,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Zg(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,r,o){switch(t.calls++,r){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:rt("WebGLInfo: Unknown draw mode:",r);break}}function a(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:a,update:i}}function Kg(n,e,t){let i=new WeakMap,a=new Ht;function s(r,o,l){let c=r.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(o);if(h===void 0||h.count!==d){let E=function(){T.dispose(),i.delete(o),o.removeEventListener("dispose",E)};h!==void 0&&h.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,M=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],S=0;p===!0&&(S=1),g===!0&&(S=2),M===!0&&(S=3);let v=o.attributes.position.count*S,A=1;v>e.maxTextureSize&&(A=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let b=new Float32Array(v*A*4*d),T=new Gs(b,v,A,d);T.type=Vn,T.needsUpdate=!0;let x=S*4;for(let C=0;C<d;C++){let R=f[C],N=m[C],L=y[C],P=v*A*4*C;for(let k=0;k<R.count;k++){let Y=k*x;p===!0&&(a.fromBufferAttribute(R,k),b[P+Y+0]=a.x,b[P+Y+1]=a.y,b[P+Y+2]=a.z,b[P+Y+3]=0),g===!0&&(a.fromBufferAttribute(N,k),b[P+Y+4]=a.x,b[P+Y+5]=a.y,b[P+Y+6]=a.z,b[P+Y+7]=0),M===!0&&(a.fromBufferAttribute(L,k),b[P+Y+8]=a.x,b[P+Y+9]=a.y,b[P+Y+10]=a.z,b[P+Y+11]=L.itemSize===4?a.w:1)}}h={count:d,texture:T,size:new xe(v,A)},i.set(o,h),o.addEventListener("dispose",E)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",r.morphTexture,t);else{let p=0;for(let M=0;M<c.length;M++)p+=c[M];let g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:s}}function $g(n,e,t,i,a){let s=new WeakMap;function r(c){let u=a.render.frame,d=c.geometry,h=e.get(c,d);if(s.get(h)!==u&&(e.update(h),s.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==u&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,u))),c.isSkinnedMesh){let p=c.skeleton;s.get(p)!==u&&(p.update(),s.set(p,u))}return h}function o(){s=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:r,dispose:o}}var Qg={[gr]:"LINEAR_TONE_MAPPING",[xr]:"REINHARD_TONE_MAPPING",[vr]:"CINEON_TONE_MAPPING",[pa]:"ACES_FILMIC_TONE_MAPPING",[yr]:"AGX_TONE_MAPPING",[Mr]:"NEUTRAL_TONE_MAPPING",[_r]:"CUSTOM_TONE_MAPPING"};function ex(n,e,t,i,a,s){let r=new qt(e,t,{type:n,depthBuffer:a,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new Et;c.setAttribute("position",new $e([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new $e([0,2,0,0,2,0],2));let u=new ts({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new yt(c,u),h=new Ji(-1,1,1,-1,0,1),p=null,g=null,M=!1,f,m=null,y=[],S=!1;this.setSize=function(v,A){r.setSize(v,A),o!==null&&o.setSize(v,A),l!==null&&l.setSize(v,A);for(let b=0;b<y.length;b++){let T=y[b];T.setSize&&T.setSize(v,A)}},this.setEffects=function(v){y=v,S=y.length>0&&y[0].isRenderPass===!0;let A=r.width,b=r.height;y.length>0&&o===null&&(o=new qt(A,b,{type:nn,depthBuffer:!1,stencilBuffer:!1}),l=new qt(A,b,{type:nn,depthBuffer:!1,stencilBuffer:!1}));for(let T=0;T<y.length;T++){let x=y[T];x.setSize&&x.setSize(A,b)}},this.begin=function(v,A){if(M||v.toneMapping===ti&&y.length===0)return!1;if(m=A,A!==null){let b=A.width,T=A.height;(r.width!==b||r.height!==T)&&this.setSize(b,T)}return S===!1&&v.setRenderTarget(r),f=v.toneMapping,v.toneMapping=ti,!0},this.hasRenderPass=function(){return S},this.end=function(v,A){v.toneMapping=f,M=!0;let b=r,T=o;for(let x=0;x<y.length;x++){let E=y[x];E.enabled!==!1&&(E.render(v,T,b,A),E.needsSwap!==!1&&(b=T,T=T===o?l:o))}if(p!==v.outputColorSpace||g!==v.toneMapping){p=v.outputColorSpace,g=v.toneMapping,u.defines={},St.getTransfer(p)===Pt&&(u.defines.SRGB_TRANSFER="");let x=Qg[g];x&&(u.defines[x]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=b.texture,v.setRenderTarget(m),v.render(d,h),m=null,M=!1},this.isCompositing=function(){return M},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),u.dispose()}}var sf=new Mn,Oh=new Wi(1,1),rf=new Gs,of=new Io,lf=new js,zd=[],kd=[],Gd=new Float32Array(16),Vd=new Float32Array(9),Hd=new Float32Array(4);function ds(n,e,t){let i=n[0];if(i<=0||i>0)return n;let a=e*t,s=zd[a];if(s===void 0&&(s=new Float32Array(a),zd[a]=s),e!==0){i.toArray(s,0);for(let r=1,o=0;r!==e;++r)o+=t,n[r].toArray(s,o)}return s}function an(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function sn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Yl(n,e){let t=kd[e];t===void 0&&(t=new Int32Array(e),kd[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function tx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function nx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;n.uniform2fv(this.addr,e),sn(t,e)}}function ix(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(an(t,e))return;n.uniform3fv(this.addr,e),sn(t,e)}}function ax(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;n.uniform4fv(this.addr,e),sn(t,e)}}function sx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(an(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),sn(t,e)}else{if(an(t,i))return;Hd.set(i),n.uniformMatrix2fv(this.addr,!1,Hd),sn(t,i)}}function rx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(an(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),sn(t,e)}else{if(an(t,i))return;Vd.set(i),n.uniformMatrix3fv(this.addr,!1,Vd),sn(t,i)}}function ox(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(an(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),sn(t,e)}else{if(an(t,i))return;Gd.set(i),n.uniformMatrix4fv(this.addr,!1,Gd),sn(t,i)}}function lx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function cx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;n.uniform2iv(this.addr,e),sn(t,e)}}function hx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;n.uniform3iv(this.addr,e),sn(t,e)}}function ux(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;n.uniform4iv(this.addr,e),sn(t,e)}}function dx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function fx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;n.uniform2uiv(this.addr,e),sn(t,e)}}function px(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;n.uniform3uiv(this.addr,e),sn(t,e)}}function mx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;n.uniform4uiv(this.addr,e),sn(t,e)}}function gx(n,e,t){let i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a);let s;this.type===n.SAMPLER_2D_SHADOW?(Oh.compareFunction=t.isReversedDepthBuffer()?Vl:Gl,s=Oh):s=sf,t.setTexture2D(e||s,a)}function xx(n,e,t){let i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture3D(e||of,a)}function vx(n,e,t){let i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTextureCube(e||lf,a)}function _x(n,e,t){let i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture2DArray(e||rf,a)}function yx(n){switch(n){case 5126:return tx;case 35664:return nx;case 35665:return ix;case 35666:return ax;case 35674:return sx;case 35675:return rx;case 35676:return ox;case 5124:case 35670:return lx;case 35667:case 35671:return cx;case 35668:case 35672:return hx;case 35669:case 35673:return ux;case 5125:return dx;case 36294:return fx;case 36295:return px;case 36296:return mx;case 35678:case 36198:case 36298:case 36306:case 35682:return gx;case 35679:case 36299:case 36307:return xx;case 35680:case 36300:case 36308:case 36293:return vx;case 36289:case 36303:case 36311:case 36292:return _x}}function Mx(n,e){n.uniform1fv(this.addr,e)}function bx(n,e){let t=ds(e,this.size,2);n.uniform2fv(this.addr,t)}function Sx(n,e){let t=ds(e,this.size,3);n.uniform3fv(this.addr,t)}function Ex(n,e){let t=ds(e,this.size,4);n.uniform4fv(this.addr,t)}function wx(n,e){let t=ds(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Ax(n,e){let t=ds(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Tx(n,e){let t=ds(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Cx(n,e){n.uniform1iv(this.addr,e)}function Dx(n,e){n.uniform2iv(this.addr,e)}function Rx(n,e){n.uniform3iv(this.addr,e)}function Px(n,e){n.uniform4iv(this.addr,e)}function Ix(n,e){n.uniform1uiv(this.addr,e)}function Lx(n,e){n.uniform2uiv(this.addr,e)}function Fx(n,e){n.uniform3uiv(this.addr,e)}function Nx(n,e){n.uniform4uiv(this.addr,e)}function Ux(n,e,t){let i=this.cache,a=e.length,s=Yl(t,a);an(i,s)||(n.uniform1iv(this.addr,s),sn(i,s));let r;this.type===n.SAMPLER_2D_SHADOW?r=Oh:r=sf;for(let o=0;o!==a;++o)t.setTexture2D(e[o]||r,s[o])}function Ox(n,e,t){let i=this.cache,a=e.length,s=Yl(t,a);an(i,s)||(n.uniform1iv(this.addr,s),sn(i,s));for(let r=0;r!==a;++r)t.setTexture3D(e[r]||of,s[r])}function Bx(n,e,t){let i=this.cache,a=e.length,s=Yl(t,a);an(i,s)||(n.uniform1iv(this.addr,s),sn(i,s));for(let r=0;r!==a;++r)t.setTextureCube(e[r]||lf,s[r])}function zx(n,e,t){let i=this.cache,a=e.length,s=Yl(t,a);an(i,s)||(n.uniform1iv(this.addr,s),sn(i,s));for(let r=0;r!==a;++r)t.setTexture2DArray(e[r]||rf,s[r])}function kx(n){switch(n){case 5126:return Mx;case 35664:return bx;case 35665:return Sx;case 35666:return Ex;case 35674:return wx;case 35675:return Ax;case 35676:return Tx;case 5124:case 35670:return Cx;case 35667:case 35671:return Dx;case 35668:case 35672:return Rx;case 35669:case 35673:return Px;case 5125:return Ix;case 36294:return Lx;case 36295:return Fx;case 36296:return Nx;case 35678:case 36198:case 36298:case 36306:case 35682:return Ux;case 35679:case 36299:case 36307:return Ox;case 35680:case 36300:case 36308:case 36293:return Bx;case 36289:case 36303:case 36311:case 36292:return zx}}var Bh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=yx(t.type)}},zh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=kx(t.type)}},kh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let a=this.seq;for(let s=0,r=a.length;s!==r;++s){let o=a[s];o.setValue(e,t[o.id],i)}}},Nh=/(\w+)(\])?(\[|\.)?/g;function Wd(n,e){n.seq.push(e),n.map[e.id]=e}function Gx(n,e,t){let i=n.name,a=i.length;for(Nh.lastIndex=0;;){let s=Nh.exec(i),r=Nh.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===a){Wd(t,c===void 0?new Bh(o,n,e):new zh(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new kh(o),Wd(t,d)),t=d}}}var hs=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){let o=e.getActiveUniform(t,r),l=e.getUniformLocation(t,o.name);Gx(o,l,this)}let a=[],s=[];for(let r of this.seq)r.type===e.SAMPLER_2D_SHADOW||r.type===e.SAMPLER_CUBE_SHADOW||r.type===e.SAMPLER_2D_ARRAY_SHADOW?a.push(r):s.push(r);a.length>0&&(this.seq=a.concat(s))}setValue(e,t,i,a){let s=this.map[t];s!==void 0&&s.setValue(e,i,a)}setOptional(e,t,i){let a=t[i];a!==void 0&&this.setValue(e,i,a)}static upload(e,t,i,a){for(let s=0,r=t.length;s!==r;++s){let o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,a)}}static seqWithValue(e,t){let i=[];for(let a=0,s=e.length;a!==s;++a){let r=e[a];r.id in t&&i.push(r)}return i}};function Xd(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Vx=37297,Hx=0;function Wx(n,e){let t=n.split(`
`),i=[],a=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let r=a;r<s;r++){let o=r+1;i.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return i.join(`
`)}var qd=new ct;function Xx(n){St._getMatrix(qd,St.workingColorSpace,n);let e=`mat3( ${qd.elements.map(t=>t.toFixed(4))} )`;switch(St.getTransfer(n)){case Os:return[e,"LinearTransferOETF"];case Pt:return[e,"sRGBTransferOETF"];default:return ot("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function jd(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Wx(n.getShaderSource(e),o)}else return s}function qx(n,e){let t=Xx(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var jx={[gr]:"Linear",[xr]:"Reinhard",[vr]:"Cineon",[pa]:"ACESFilmic",[yr]:"AgX",[Mr]:"Neutral",[_r]:"Custom"};function Yx(n,e){let t=jx[e];return t===void 0?(ot("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Wl=new O;function Jx(){St.getLuminanceCoefficients(Wl);let n=Wl.x.toFixed(4),e=Wl.y.toFixed(4),t=Wl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Zx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ir).join(`
`)}function Kx(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function $x(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let a=0;a<i;a++){let s=n.getActiveAttrib(e,a),r=s.name,o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[r]={type:s.type,location:n.getAttribLocation(e,r),locationSize:o}}return t}function Ir(n){return n!==""}function Yd(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Jd(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Qx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Gh(n){return n.replace(Qx,tv)}var ev=new Map;function tv(n,e){let t=vt[e];if(t===void 0){let i=ev.get(e);if(i!==void 0)t=vt[i],ot('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return Gh(t)}var nv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Zd(n){return n.replace(nv,iv)}function iv(n,e,t,i){let a="";for(let s=parseInt(e);s<parseInt(t);s++)a+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return a}function Kd(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var av={[da]:"SHADOWMAP_TYPE_PCF",[as]:"SHADOWMAP_TYPE_VSM"};function sv(n){return av[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var rv={[Ki]:"ENVMAP_TYPE_CUBE",[ma]:"ENVMAP_TYPE_CUBE",[br]:"ENVMAP_TYPE_CUBE_UV"};function ov(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":rv[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var lv={[ma]:"ENVMAP_MODE_REFRACTION"};function cv(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":lv[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var hv={[hh]:"ENVMAP_BLENDING_MULTIPLY",[ud]:"ENVMAP_BLENDING_MIX",[dd]:"ENVMAP_BLENDING_ADD"};function uv(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":hv[n.combine]||"ENVMAP_BLENDING_NONE"}function dv(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function fv(n,e,t,i){let a=n.getContext(),s=t.defines,r=t.vertexShader,o=t.fragmentShader,l=sv(t),c=ov(t),u=cv(t),d=uv(t),h=dv(t),p=Zx(t),g=Kx(s),M=a.createProgram(),f,m,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ir).join(`
`),f.length>0&&(f+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ir).join(`
`),m.length>0&&(m+=`
`)):(f=[Kd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ir).join(`
`),m=[Kd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ti?"#define TONE_MAPPING":"",t.toneMapping!==ti?vt.tonemapping_pars_fragment:"",t.toneMapping!==ti?Yx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",vt.colorspace_pars_fragment,qx("linearToOutputTexel",t.outputColorSpace),Jx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ir).join(`
`)),r=Gh(r),r=Yd(r,t),r=Jd(r,t),o=Gh(o),o=Yd(o,t),o=Jd(o,t),r=Zd(r),o=Zd(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,f=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,m=["#define varying in",t.glslVersion===yh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===yh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let S=y+f+r,v=y+m+o,A=Xd(a,a.VERTEX_SHADER,S),b=Xd(a,a.FRAGMENT_SHADER,v);a.attachShader(M,A),a.attachShader(M,b),t.index0AttributeName!==void 0?a.bindAttribLocation(M,0,t.index0AttributeName):t.hasPositionAttribute===!0&&a.bindAttribLocation(M,0,"position"),a.linkProgram(M);function T(R){if(n.debug.checkShaderErrors){let N=a.getProgramInfoLog(M)||"",L=a.getShaderInfoLog(A)||"",P=a.getShaderInfoLog(b)||"",k=N.trim(),Y=L.trim(),U=P.trim(),V=!0,z=!0;if(a.getProgramParameter(M,a.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(a,M,A,b);else{let q=jd(a,A,"vertex"),j=jd(a,b,"fragment");rt("WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(M,a.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+k+`
`+q+`
`+j)}else k!==""?ot("WebGLProgram: Program Info Log:",k):(Y===""||U==="")&&(z=!1);z&&(R.diagnostics={runnable:V,programLog:k,vertexShader:{log:Y,prefix:f},fragmentShader:{log:U,prefix:m}})}a.deleteShader(A),a.deleteShader(b),x=new hs(a,M),E=$x(a,M)}let x;this.getUniforms=function(){return x===void 0&&T(this),x};let E;this.getAttributes=function(){return E===void 0&&T(this),E};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=a.getProgramParameter(M,Vx)),C},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(M),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Hx++,this.cacheKey=e,this.usedTimes=1,this.program=M,this.vertexShader=A,this.fragmentShader=b,this}var pv=0,Vh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let a=this._getShaderCacheForMaterial(e);return a.has(t)===!1&&(a.add(t),t.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Hh(e),t.set(e,i)),i}},Hh=class{constructor(e){this.id=pv++,this.code=e,this.usedTimes=0}};function mv(n){return n===ea||n===Cr||n===Dr}function gv(n,e,t,i,a,s){let r=new qa,o=new Vh,l=new Set,c=[],u=new Map,d=i.logarithmicDepthBuffer,h=i.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(x){return l.add(x),x===0?"uv":`uv${x}`}function M(x,E,C,R,N,L){let P=R.fog,k=N.geometry,Y=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?R.environment:null,U=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,V=e.get(x.envMap||Y,U),z=V&&V.mapping===br?V.image.height:null,q=p[x.type];x.precision!==null&&(h=i.getMaxPrecision(x.precision),h!==x.precision&&ot("WebGLProgram.getParameters:",x.precision,"not supported, using",h,"instead."));let j=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ee=j!==void 0?j.length:0,fe=0;k.morphAttributes.position!==void 0&&(fe=1),k.morphAttributes.normal!==void 0&&(fe=2),k.morphAttributes.color!==void 0&&(fe=3);let Ne,Xe,at,X;if(q){let ht=gi[q];Ne=ht.vertexShader,Xe=ht.fragmentShader}else{Ne=x.vertexShader,Xe=x.fragmentShader;let ht=o.getVertexShaderStage(x),At=o.getFragmentShaderStage(x);o.update(x,ht,At),at=ht.id,X=At.id}let ie=n.getRenderTarget(),Se=n.state.buffers.depth.getReversed(),Ye=N.isInstancedMesh===!0,be=N.isBatchedMesh===!0,et=!!x.map,Je=!!x.matcap,oe=!!V,pe=!!x.aoMap,ue=!!x.lightMap,K=!!x.bumpMap&&x.wireframe===!1,Q=!!x.normalMap,ye=!!x.displacementMap,me=!!x.emissiveMap,Ee=!!x.metalnessMap,Be=!!x.roughnessMap,F=x.anisotropy>0,tt=x.clearcoat>0,nt=x.dispersion>0,D=x.retroreflectivity>0,_=x.iridescence>0,W=x.sheen>0,B=x.transmission>0,J=F&&!!x.anisotropyMap,Z=tt&&!!x.clearcoatMap,re=tt&&!!x.clearcoatNormalMap,$=tt&&!!x.clearcoatRoughnessMap,le=_&&!!x.iridescenceMap,Te=_&&!!x.iridescenceThicknessMap,Ge=W&&!!x.sheenColorMap,Ie=W&&!!x.sheenRoughnessMap,Fe=!!x.specularMap,qe=!!x.specularColorMap,Qe=!!x.specularIntensityMap,lt=B&&!!x.transmissionMap,H=B&&!!x.thicknessMap,Re=!!x.gradientMap,he=!!x.alphaMap,De=x.alphaTest>0,Me=!!x.alphaHash,ce=!!x.extensions,Pe=ti;x.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(Pe=n.toneMapping);let Ue={shaderID:q,shaderType:x.type,shaderName:x.name,vertexShader:Ne,fragmentShader:Xe,defines:x.defines,customVertexShaderID:at,customFragmentShaderID:X,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:h,batching:be,batchingColor:be&&N._colorsTexture!==null,instancing:Ye,instancingColor:Ye&&N.instanceColor!==null,instancingMorph:Ye&&N.morphTexture!==null,outputColorSpace:ie===null?n.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:St.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:et,matcap:Je,envMap:oe,envMapMode:oe&&V.mapping,envMapCubeUVHeight:z,aoMap:pe,lightMap:ue,bumpMap:K,normalMap:Q,displacementMap:ye,emissiveMap:me,normalMapObjectSpace:Q&&x.normalMapType===md,normalMapTangentSpace:Q&&x.normalMapType===kl,packedNormalMap:Q&&x.normalMapType===kl&&mv(x.normalMap.format),metalnessMap:Ee,roughnessMap:Be,anisotropy:F,anisotropyMap:J,clearcoat:tt,clearcoatMap:Z,clearcoatNormalMap:re,clearcoatRoughnessMap:$,dispersion:nt,retroreflection:D,iridescence:_,iridescenceMap:le,iridescenceThicknessMap:Te,sheen:W,sheenColorMap:Ge,sheenRoughnessMap:Ie,specularMap:Fe,specularColorMap:qe,specularIntensityMap:Qe,transmission:B,transmissionMap:lt,thicknessMap:H,gradientMap:Re,opaque:x.transparent===!1&&x.blending===ss&&x.alphaToCoverage===!1,alphaMap:he,alphaTest:De,alphaHash:Me,combine:x.combine,mapUv:et&&g(x.map.channel),aoMapUv:pe&&g(x.aoMap.channel),lightMapUv:ue&&g(x.lightMap.channel),bumpMapUv:K&&g(x.bumpMap.channel),normalMapUv:Q&&g(x.normalMap.channel),displacementMapUv:ye&&g(x.displacementMap.channel),emissiveMapUv:me&&g(x.emissiveMap.channel),metalnessMapUv:Ee&&g(x.metalnessMap.channel),roughnessMapUv:Be&&g(x.roughnessMap.channel),anisotropyMapUv:J&&g(x.anisotropyMap.channel),clearcoatMapUv:Z&&g(x.clearcoatMap.channel),clearcoatNormalMapUv:re&&g(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:$&&g(x.clearcoatRoughnessMap.channel),iridescenceMapUv:le&&g(x.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&g(x.iridescenceThicknessMap.channel),sheenColorMapUv:Ge&&g(x.sheenColorMap.channel),sheenRoughnessMapUv:Ie&&g(x.sheenRoughnessMap.channel),specularMapUv:Fe&&g(x.specularMap.channel),specularColorMapUv:qe&&g(x.specularColorMap.channel),specularIntensityMapUv:Qe&&g(x.specularIntensityMap.channel),transmissionMapUv:lt&&g(x.transmissionMap.channel),thicknessMapUv:H&&g(x.thicknessMap.channel),alphaMapUv:he&&g(x.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Q||F),vertexNormals:!!k.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!k.attributes.uv&&(et||he),fog:!!P,useFog:x.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||k.attributes.normal===void 0&&Q===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Se,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:fe,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:L.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:Pe,decodeVideoTexture:et&&x.map.isVideoTexture===!0&&St.getTransfer(x.map.colorSpace)===Pt,decodeVideoTextureEmissive:me&&x.emissiveMap.isVideoTexture===!0&&St.getTransfer(x.emissiveMap.colorSpace)===Pt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Ot,flipSided:x.side===Zt,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:ce&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ce&&x.extensions.multiDraw===!0||be)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Ue.vertexUv1s=l.has(1),Ue.vertexUv2s=l.has(2),Ue.vertexUv3s=l.has(3),l.clear(),Ue}function f(x){let E=[];if(x.shaderID?E.push(x.shaderID):(E.push(x.customVertexShaderID),E.push(x.customFragmentShaderID)),x.defines!==void 0)for(let C in x.defines)E.push(C),E.push(x.defines[C]);return x.isRawShaderMaterial===!1&&(m(E,x),y(E,x),E.push(n.outputColorSpace)),E.push(x.customProgramCacheKey),E.join()}function m(x,E){x.push(E.precision),x.push(E.outputColorSpace),x.push(E.envMapMode),x.push(E.envMapCubeUVHeight),x.push(E.mapUv),x.push(E.alphaMapUv),x.push(E.lightMapUv),x.push(E.aoMapUv),x.push(E.bumpMapUv),x.push(E.normalMapUv),x.push(E.displacementMapUv),x.push(E.emissiveMapUv),x.push(E.metalnessMapUv),x.push(E.roughnessMapUv),x.push(E.anisotropyMapUv),x.push(E.clearcoatMapUv),x.push(E.clearcoatNormalMapUv),x.push(E.clearcoatRoughnessMapUv),x.push(E.iridescenceMapUv),x.push(E.iridescenceThicknessMapUv),x.push(E.sheenColorMapUv),x.push(E.sheenRoughnessMapUv),x.push(E.specularMapUv),x.push(E.specularColorMapUv),x.push(E.specularIntensityMapUv),x.push(E.transmissionMapUv),x.push(E.thicknessMapUv),x.push(E.combine),x.push(E.fogExp2),x.push(E.sizeAttenuation),x.push(E.morphTargetsCount),x.push(E.morphAttributeCount),x.push(E.numSunLights),x.push(E.numDirLights),x.push(E.numPointLights),x.push(E.numSpotLights),x.push(E.numSpotLightMaps),x.push(E.numHemiLights),x.push(E.numRectAreaLights),x.push(E.numSunLightShadows),x.push(E.numDirLightShadows),x.push(E.numPointLightShadows),x.push(E.numSpotLightShadows),x.push(E.numSpotLightShadowsWithMaps),x.push(E.numLightProbes),x.push(E.shadowMapType),x.push(E.toneMapping),x.push(E.numClippingPlanes),x.push(E.numClipIntersection),x.push(E.depthPacking)}function y(x,E){r.disableAll(),E.instancing&&r.enable(0),E.instancingColor&&r.enable(1),E.instancingMorph&&r.enable(2),E.matcap&&r.enable(3),E.envMap&&r.enable(4),E.normalMapObjectSpace&&r.enable(5),E.normalMapTangentSpace&&r.enable(6),E.clearcoat&&r.enable(7),E.iridescence&&r.enable(8),E.alphaTest&&r.enable(9),E.vertexColors&&r.enable(10),E.vertexAlphas&&r.enable(11),E.vertexUv1s&&r.enable(12),E.vertexUv2s&&r.enable(13),E.vertexUv3s&&r.enable(14),E.vertexTangents&&r.enable(15),E.anisotropy&&r.enable(16),E.alphaHash&&r.enable(17),E.batching&&r.enable(18),E.dispersion&&r.enable(19),E.retroreflection&&r.enable(24),E.batchingColor&&r.enable(20),E.gradientMap&&r.enable(21),E.packedNormalMap&&r.enable(22),E.vertexNormals&&r.enable(23),x.push(r.mask),r.disableAll(),E.fog&&r.enable(0),E.useFog&&r.enable(1),E.flatShading&&r.enable(2),E.logarithmicDepthBuffer&&r.enable(3),E.reversedDepthBuffer&&r.enable(4),E.skinning&&r.enable(5),E.morphTargets&&r.enable(6),E.morphNormals&&r.enable(7),E.morphColors&&r.enable(8),E.premultipliedAlpha&&r.enable(9),E.shadowMapEnabled&&r.enable(10),E.doubleSided&&r.enable(11),E.flipSided&&r.enable(12),E.useDepthPacking&&r.enable(13),E.dithering&&r.enable(14),E.transmission&&r.enable(15),E.sheen&&r.enable(16),E.opaque&&r.enable(17),E.pointsUvs&&r.enable(18),E.decodeVideoTexture&&r.enable(19),E.decodeVideoTextureEmissive&&r.enable(20),E.alphaToCoverage&&r.enable(21),E.numLightProbeGrids>0&&r.enable(22),E.hasPositionAttribute&&r.enable(23),x.push(r.mask)}function S(x){let E=p[x.type],C;if(E){let R=gi[E];C=Ri.clone(R.uniforms)}else C=x.uniforms;return C}function v(x,E){let C=u.get(E);return C!==void 0?++C.usedTimes:(C=new fv(n,E,x,a),c.push(C),u.set(E,C)),C}function A(x){if(--x.usedTimes===0){let E=c.indexOf(x);c[E]=c[c.length-1],c.pop(),u.delete(x.cacheKey),x.destroy()}}function b(x){o.remove(x)}function T(){o.dispose()}return{getParameters:M,getProgramCacheKey:f,getUniforms:S,acquireProgram:v,releaseProgram:A,releaseShaderCache:b,programs:c,dispose:T}}function xv(){let n=new WeakMap;function e(r){return n.has(r)}function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function i(r){n.delete(r)}function a(r,o,l){n.get(r)[o]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:a,dispose:s}}function vv(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function $d(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Qd(){let n=[],e=0,t=[],i=[],a=[];function s(){e=0,t.length=0,i.length=0,a.length=0}function r(h){let p=0;return h.isInstancedMesh&&(p+=2),h.isSkinnedMesh&&(p+=1),p}function o(h,p,g,M,f,m){let y=n[e];return y===void 0?(y={id:h.id,object:h,geometry:p,material:g,materialVariant:r(h),groupOrder:M,renderOrder:h.renderOrder,z:f,group:m},n[e]=y):(y.id=h.id,y.object=h,y.geometry=p,y.material=g,y.materialVariant=r(h),y.groupOrder=M,y.renderOrder=h.renderOrder,y.z=f,y.group=m),e++,y}function l(h,p,g,M,f,m,y){y.reversedDepth===!0&&(f=-f);let S=o(h,p,g,M,f,m);g.transmission>0?i.push(S):g.transparent===!0?a.push(S):t.push(S)}function c(h,p,g,M,f,m){let y=o(h,p,g,M,f,m);g.transmission>0?i.unshift(y):g.transparent===!0?a.unshift(y):t.unshift(y)}function u(h,p){t.length>1&&t.sort(h||vv),i.length>1&&i.sort(p||$d),a.length>1&&a.sort(p||$d)}function d(){for(let h=e,p=n.length;h<p;h++){let g=n[h];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:a,init:s,push:l,unshift:c,finish:d,sort:u}}function _v(){let n=new WeakMap;function e(i,a){let s=n.get(i),r;return s===void 0?(r=new Qd,n.set(i,[r])):a>=s.length?(r=new Qd,s.push(r)):r=s[a],r}function t(){n=new WeakMap}return{get:e,dispose:t}}function yv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new Le};break;case"SpotLight":t={position:new O,direction:new O,color:new Le,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new Le,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new Le,groundColor:new Le};break;case"RectAreaLight":t={color:new Le,position:new O,halfWidth:new O,halfHeight:new O};break}return n[e.id]=t,t}}}function Mv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var bv=0;function Sv(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Ev(n){let e=new yv,t=Mv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new O);let a=new O,s=new xt,r=new xt;function o(c){let u=0,d=0,h=0;for(let N=0;N<9;N++)i.probe[N].set(0,0,0);let p=0,g=0,M=0,f=0,m=0,y=0,S=0,v=0,A=0,b=0,T=0,x=0,E=0,C=0;c.sort(Sv);for(let N=0,L=c.length;N<L;N++){let P=c[N],k=P.color,Y=P.intensity,U=P.distance,V=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===ea?V=P.shadow.map.texture:V=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)u+=k.r*Y,d+=k.g*Y,h+=k.b*Y;else if(P.isLightProbe){for(let z=0;z<9;z++)i.probe[z].addScaledVector(P.sh.coefficients[z],Y);C++}else if(P.isSunLight){let z=e.get(P);if(z.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let q=P.shadow,j=t.get(P);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize.copy(q.mapSize).multiply(q.getFrameExtents()),i.sunShadow[g]=j,i.sunShadowMap[g]=V;let ee=q.getViewportCount();for(let fe=0;fe<ee;fe++)i.sunShadowMatrix[M+fe]=q.getMatrix(fe),i.sunShadowCascade[M+fe]=q._cascadeData[fe];M+=ee,g++}i.sun[p]=z,p++}else if(P.isDirectionalLight){let z=e.get(P);if(z.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let q=P.shadow,j=t.get(P);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize=q.mapSize,i.directionalShadow[f]=j,i.directionalShadowMap[f]=V,i.directionalShadowMatrix[f]=P.shadow.matrix,A++}i.directional[f]=z,f++}else if(P.isSpotLight){let z=e.get(P);z.position.setFromMatrixPosition(P.matrixWorld),z.color.copy(k).multiplyScalar(Y),z.distance=U,z.coneCos=Math.cos(P.angle),z.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),z.decay=P.decay,i.spot[y]=z;let q=P.shadow;if(P.map&&(i.spotLightMap[x]=P.map,x++,q.updateMatrices(P),P.castShadow&&E++),i.spotLightMatrix[y]=q.matrix,P.castShadow){let j=t.get(P);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize=q.mapSize,i.spotShadow[y]=j,i.spotShadowMap[y]=V,T++}y++}else if(P.isRectAreaLight){let z=e.get(P);z.color.copy(k).multiplyScalar(Y),z.halfWidth.set(P.width*.5,0,0),z.halfHeight.set(0,P.height*.5,0),i.rectArea[S]=z,S++}else if(P.isPointLight){let z=e.get(P);if(z.color.copy(P.color).multiplyScalar(P.intensity),z.distance=P.distance,z.decay=P.decay,P.castShadow){let q=P.shadow,j=t.get(P);j.shadowIntensity=q.intensity,j.shadowBias=q.bias,j.shadowNormalBias=q.normalBias,j.shadowRadius=q.radius,j.shadowMapSize=q.mapSize,j.shadowCameraNear=q.camera.near,j.shadowCameraFar=q.camera.far,i.pointShadow[m]=j,i.pointShadowMap[m]=V,i.pointShadowMatrix[m]=P.shadow.matrix,b++}i.point[m]=z,m++}else if(P.isHemisphereLight){let z=e.get(P);z.skyColor.copy(P.color).multiplyScalar(Y),z.groundColor.copy(P.groundColor).multiplyScalar(Y),i.hemi[v]=z,v++}}S>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ke.LTC_FLOAT_1,i.rectAreaLTC2=ke.LTC_FLOAT_2):(i.rectAreaLTC1=ke.LTC_HALF_1,i.rectAreaLTC2=ke.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;let R=i.hash;(R.sunLength!==p||R.directionalLength!==f||R.pointLength!==m||R.spotLength!==y||R.rectAreaLength!==S||R.hemiLength!==v||R.numSunShadows!==g||R.numDirectionalShadows!==A||R.numPointShadows!==b||R.numSpotShadows!==T||R.numSpotMaps!==x||R.numLightProbes!==C)&&(i.sun.length=p,i.directional.length=f,i.spot.length=y,i.rectArea.length=S,i.point.length=m,i.hemi.length=v,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=M,i.sunShadowCascade.length=M,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=T,i.spotShadowMap.length=T,i.spotLightMatrix.length=T+x-E,i.spotLightMap.length=x,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=C,R.sunLength=p,R.directionalLength=f,R.pointLength=m,R.spotLength=y,R.rectAreaLength=S,R.hemiLength=v,R.numSunShadows=g,R.numDirectionalShadows=A,R.numPointShadows=b,R.numSpotShadows=T,R.numSpotMaps=x,R.numLightProbes=C,i.version=bv++)}function l(c,u){let d=0,h=0,p=0,g=0,M=0,f=0,m=u.matrixWorldInverse;for(let y=0,S=c.length;y<S;y++){let v=c[y];if(v.isSunLight){let A=i.sun[d];A.direction.setFromMatrixPosition(v.matrixWorld),A.direction.transformDirection(m),d++}else if(v.isDirectionalLight){let A=i.directional[h];A.direction.setFromMatrixPosition(v.matrixWorld),a.setFromMatrixPosition(v.target.matrixWorld),A.direction.sub(a),A.direction.transformDirection(m),h++}else if(v.isSpotLight){let A=i.spot[g];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(v.matrixWorld),a.setFromMatrixPosition(v.target.matrixWorld),A.direction.sub(a),A.direction.transformDirection(m),g++}else if(v.isRectAreaLight){let A=i.rectArea[M];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(m),r.identity(),s.copy(v.matrixWorld),s.premultiply(m),r.extractRotation(s),A.halfWidth.set(v.width*.5,0,0),A.halfHeight.set(0,v.height*.5,0),A.halfWidth.applyMatrix4(r),A.halfHeight.applyMatrix4(r),M++}else if(v.isPointLight){let A=i.point[p];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(m),p++}else if(v.isHemisphereLight){let A=i.hemi[f];A.direction.setFromMatrixPosition(v.matrixWorld),A.direction.transformDirection(m),f++}}}return{setup:o,setupView:l,state:i}}function ef(n){let e=new Ev(n),t=[],i=[],a=[];function s(h){d.camera=h,t.length=0,i.length=0,a.length=0}function r(h){t.push(h)}function o(h){i.push(h)}function l(h){a.push(h)}function c(){e.setup(t)}function u(h){e.setupView(t,h)}let d={lightsArray:t,shadowsArray:i,lightProbeGridArray:a,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:d,setupLights:c,setupLightsView:u,pushLight:r,pushShadow:o,pushLightProbeGrid:l}}function wv(n){let e=new WeakMap;function t(a,s=0){let r=e.get(a),o;return r===void 0?(o=new ef(n),e.set(a,[o])):s>=r.length?(o=new ef(n),r.push(o)):o=r[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var Av=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Tv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Cv=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],Dv=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],tf=new xt,Pr=new O,Uh=new O;function Rv(n,e,t){let i=new Ja,a=new xe,s=new xe,r=new Ht,o=new ns,l=new ko,c={},u=t.maxTextureSize,d={[Zi]:Zt,[Zt]:Zi,[Ot]:Ot},h=new kt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xe},radius:{value:4}},vertexShader:Av,fragmentShader:Tv}),p=h.clone();p.defines.HORIZONTAL_PASS=1;let g=new Et;g.setAttribute("position",new Sn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new yt(g,h),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=da;let m=this.type;this.render=function(b,T,x){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||b.length===0)return;this.type===qu&&(ot("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=da);let E=n.getRenderTarget(),C=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),N=n.state;N.setBlending(Gn),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let L=m!==this.type;L&&T.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(k=>k.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,k=b.length;P<k;P++){let Y=b[P],U=Y.shadow;if(U===void 0){ot("WebGLShadowMap:",Y,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;a.copy(U.mapSize);let V=U.getFrameExtents();a.multiply(V),s.copy(U.mapSize),(a.x>u||a.y>u)&&(a.x>u&&(s.x=Math.floor(u/V.x),a.x=s.x*V.x,U.mapSize.x=s.x),a.y>u&&(s.y=Math.floor(u/V.y),a.y=s.y*V.y,U.mapSize.y=s.y));let z=n.state.buffers.depth.getReversed();if(U.camera._reversedDepth=z,U.map===null||L===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===as){if(Y.isPointLight){ot("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new qt(a.x,a.y,{format:ea,type:nn,minFilter:dn,magFilter:dn,generateMipmaps:!1}),U.map.texture.name=Y.name+".shadowMap",U.map.depthTexture=new Wi(a.x,a.y,Vn),U.map.depthTexture.name=Y.name+".shadowMapDepth",U.map.depthTexture.format=hi,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=hn,U.map.depthTexture.magFilter=hn}else Y.isPointLight?(U.map=new Xl(a.x),U.map.depthTexture=new Fo(a.x,ni)):(U.map=new qt(a.x,a.y),U.map.depthTexture=new Wi(a.x,a.y,ni)),U.map.depthTexture.name=Y.name+".shadowMap",U.map.depthTexture.format=hi,this.type===da?(U.map.depthTexture.compareFunction=z?Vl:Gl,U.map.depthTexture.minFilter=dn,U.map.depthTexture.magFilter=dn):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=hn,U.map.depthTexture.magFilter=hn);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==a.x||U.map.height!==a.y)&&U.map.setSize(a.x,a.y);let q=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();Y.isPointLight!==!0&&U.updateMatrices(Y,x);for(let j=0;j<q;j++){let ee=U.getCamera(j);if(Y.isPointLight){let fe=U.camera,Ne=U.matrix,Xe=Y.distance||fe.far;Xe!==fe.far&&(fe.far=Xe,fe.updateProjectionMatrix()),Pr.setFromMatrixPosition(Y.matrixWorld),fe.position.copy(Pr),Uh.copy(fe.position),Uh.add(Cv[j]),fe.up.copy(Dv[j]),fe.lookAt(Uh),fe.updateMatrixWorld(),Ne.makeTranslation(-Pr.x,-Pr.y,-Pr.z),tf.multiplyMatrices(fe.projectionMatrix,fe.matrixWorldInverse),U._frustum.setFromProjectionMatrix(tf,fe.coordinateSystem,fe.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)n.setRenderTarget(U.map,j),n.clear();else{j===0&&(n.setRenderTarget(U.map),n.clear());let fe=U.getViewport(j);r.set(s.x*fe.x,s.y*fe.y,s.x*fe.z,s.y*fe.w),N.viewport(r)}i=U.getFrustum(j),v(T,x,ee,Y,this.type)}U.isPointLightShadow!==!0&&this.type===as&&y(U,x),U.needsUpdate=!1}m=this.type,f.needsUpdate=!1,n.setRenderTarget(E,C,R)};function y(b,T){let x=e.update(M);h.defines.VSM_SAMPLES!==b.blurSamples&&(h.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null?b.mapPass=new qt(a.x,a.y,{format:ea,type:nn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),h.uniforms.shadow_pass.value=b.map.depthTexture,h.uniforms.resolution.value.set(b.map.width,b.map.height),h.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(T,null,x,h,M,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value.set(b.map.width,b.map.height),p.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(T,null,x,p,M,null)}function S(b,T,x,E){let C=null,R=x.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(R!==void 0)C=R;else if(C=x.isPointLight===!0?l:o,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let N=C.uuid,L=T.uuid,P=c[N];P===void 0&&(P={},c[N]=P);let k=P[L];k===void 0&&(k=C.clone(),P[L]=k,T.addEventListener("dispose",A)),C=k}if(C.visible=T.visible,C.wireframe=T.wireframe,E===as?C.side=T.shadowSide!==null?T.shadowSide:T.side:C.side=T.shadowSide!==null?T.shadowSide:d[T.side],C.alphaMap=T.alphaMap,C.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,C.map=T.map,C.clipShadows=T.clipShadows,C.clippingPlanes=T.clippingPlanes,C.clipIntersection=T.clipIntersection,C.displacementMap=T.displacementMap,C.displacementScale=T.displacementScale,C.displacementBias=T.displacementBias,C.wireframeLinewidth=T.wireframeLinewidth,C.linewidth=T.linewidth,x.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let N=n.properties.get(C);N.light=x}return C}function v(b,T,x,E,C){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&C===as)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,b.matrixWorld);let L=e.update(b),P=b.material;if(Array.isArray(P)){let k=L.groups;for(let Y=0,U=k.length;Y<U;Y++){let V=k[Y],z=P[V.materialIndex];if(z&&z.visible){let q=S(b,z,E,C);b.onBeforeShadow(n,b,T,x,L,q,V),n.renderBufferDirect(x,null,L,q,b,V),b.onAfterShadow(n,b,T,x,L,q,V)}}}else if(P.visible){let k=S(b,P,E,C);b.onBeforeShadow(n,b,T,x,L,k,null),n.renderBufferDirect(x,null,L,k,b,null),b.onAfterShadow(n,b,T,x,L,k,null)}}let N=b.children;for(let L=0,P=N.length;L<P;L++)v(N[L],T,x,E,C)}function A(b){b.target.removeEventListener("dispose",A);for(let x in c){let E=c[x],C=b.target.uuid;C in E&&(E[C].dispose(),delete E[C])}}}function Pv(n,e){function t(){let H=!1,Re=new Ht,he=null,De=new Ht(0,0,0,0);return{setMask:function(Me){he!==Me&&!H&&(n.colorMask(Me,Me,Me,Me),he=Me)},setLocked:function(Me){H=Me},setClear:function(Me,ce,Pe,Ue,ht){ht===!0&&(Me*=Ue,ce*=Ue,Pe*=Ue),Re.set(Me,ce,Pe,Ue),De.equals(Re)===!1&&(n.clearColor(Me,ce,Pe,Ue),De.copy(Re))},reset:function(){H=!1,he=null,De.set(-1,0,0,0)}}}function i(){let H=!1,Re=!1,he=null,De=null,Me=null;return{setReversed:function(ce){if(Re!==ce){let Pe=e.get("EXT_clip_control");ce?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT),Re=ce;let Ue=Me;Me=null,this.setClear(Ue)}},getReversed:function(){return Re},setTest:function(ce){ce?ie(n.DEPTH_TEST):Se(n.DEPTH_TEST)},setMask:function(ce){he!==ce&&!H&&(n.depthMask(ce),he=ce)},setFunc:function(ce){if(Re&&(ce=Ad[ce]),De!==ce){switch(ce){case Mo:n.depthFunc(n.NEVER);break;case bo:n.depthFunc(n.ALWAYS);break;case So:n.depthFunc(n.LESS);break;case Ga:n.depthFunc(n.LEQUAL);break;case Eo:n.depthFunc(n.EQUAL);break;case wo:n.depthFunc(n.GEQUAL);break;case Ao:n.depthFunc(n.GREATER);break;case To:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}De=ce}},setLocked:function(ce){H=ce},setClear:function(ce){Me!==ce&&(Me=ce,Re&&(ce=1-ce),n.clearDepth(ce))},reset:function(){H=!1,he=null,De=null,Me=null,Re=!1}}}function a(){let H=!1,Re=null,he=null,De=null,Me=null,ce=null,Pe=null,Ue=null,ht=null;return{setTest:function(At){H||(At?ie(n.STENCIL_TEST):Se(n.STENCIL_TEST))},setMask:function(At){Re!==At&&!H&&(n.stencilMask(At),Re=At)},setFunc:function(At,jt,fn){(he!==At||De!==jt||Me!==fn)&&(n.stencilFunc(At,jt,fn),he=At,De=jt,Me=fn)},setOp:function(At,jt,fn){(ce!==At||Pe!==jt||Ue!==fn)&&(n.stencilOp(At,jt,fn),ce=At,Pe=jt,Ue=fn)},setLocked:function(At){H=At},setClear:function(At){ht!==At&&(n.clearStencil(At),ht=At)},reset:function(){H=!1,Re=null,he=null,De=null,Me=null,ce=null,Pe=null,Ue=null,ht=null}}}let s=new t,r=new i,o=new a,l=new WeakMap,c=new WeakMap,u={},d={},h={},p=new WeakMap,g=[],M=null,f=!1,m=null,y=null,S=null,v=null,A=null,b=null,T=null,x=new Le(0,0,0),E=0,C=!1,R=null,N=null,L=null,P=null,k=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,V=0,z=n.getParameter(n.VERSION);z.indexOf("WebGL")!==-1?(V=parseFloat(/^WebGL (\d)/.exec(z)[1]),U=V>=1):z.indexOf("OpenGL ES")!==-1&&(V=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),U=V>=2);let q=null,j={},ee=n.getParameter(n.SCISSOR_BOX),fe=n.getParameter(n.VIEWPORT),Ne=new Ht().fromArray(ee),Xe=new Ht().fromArray(fe);function at(H,Re,he,De){let Me=new Uint8Array(4),ce=n.createTexture();n.bindTexture(H,ce),n.texParameteri(H,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(H,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Pe=0;Pe<he;Pe++)H===n.TEXTURE_3D||H===n.TEXTURE_2D_ARRAY?n.texImage3D(Re,0,n.RGBA,1,1,De,0,n.RGBA,n.UNSIGNED_BYTE,Me):n.texImage2D(Re+Pe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Me);return ce}let X={};X[n.TEXTURE_2D]=at(n.TEXTURE_2D,n.TEXTURE_2D,1),X[n.TEXTURE_CUBE_MAP]=at(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[n.TEXTURE_2D_ARRAY]=at(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),X[n.TEXTURE_3D]=at(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ie(n.DEPTH_TEST),r.setFunc(Ga),K(!1),Q(sh),ie(n.CULL_FACE),pe(Gn);function ie(H){u[H]!==!0&&(n.enable(H),u[H]=!0)}function Se(H){u[H]!==!1&&(n.disable(H),u[H]=!1)}function Ye(H,Re){return h[H]!==Re?(n.bindFramebuffer(H,Re),h[H]=Re,H===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=Re),H===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=Re),!0):!1}function be(H,Re){let he=g,De=!1;if(H){he=p.get(Re),he===void 0&&(he=[],p.set(Re,he));let Me=H.textures;if(he.length!==Me.length||he[0]!==n.COLOR_ATTACHMENT0){for(let ce=0,Pe=Me.length;ce<Pe;ce++)he[ce]=n.COLOR_ATTACHMENT0+ce;he.length=Me.length,De=!0}}else he[0]!==n.BACK&&(he[0]=n.BACK,De=!0);De&&n.drawBuffers(he)}function et(H){return M!==H?(n.useProgram(H),M=H,!0):!1}let Je={[fa]:n.FUNC_ADD,[Yu]:n.FUNC_SUBTRACT,[Ju]:n.FUNC_REVERSE_SUBTRACT};Je[Zu]=n.MIN,Je[Ku]=n.MAX;let oe={[$u]:n.ZERO,[Qu]:n.ONE,[ed]:n.SRC_COLOR,[lh]:n.SRC_ALPHA,[rd]:n.SRC_ALPHA_SATURATE,[ad]:n.DST_COLOR,[nd]:n.DST_ALPHA,[td]:n.ONE_MINUS_SRC_COLOR,[ch]:n.ONE_MINUS_SRC_ALPHA,[sd]:n.ONE_MINUS_DST_COLOR,[id]:n.ONE_MINUS_DST_ALPHA,[od]:n.CONSTANT_COLOR,[ld]:n.ONE_MINUS_CONSTANT_COLOR,[cd]:n.CONSTANT_ALPHA,[hd]:n.ONE_MINUS_CONSTANT_ALPHA};function pe(H,Re,he,De,Me,ce,Pe,Ue,ht,At){if(H===Gn){f===!0&&(Se(n.BLEND),f=!1);return}if(f===!1&&(ie(n.BLEND),f=!0),H!==ju){if(H!==m||At!==C){if((y!==fa||A!==fa)&&(n.blendEquation(n.FUNC_ADD),y=fa,A=fa),At)switch(H){case ss:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Kt:n.blendFunc(n.ONE,n.ONE);break;case rh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case oh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:rt("WebGLState: Invalid blending: ",H);break}else switch(H){case ss:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Kt:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case rh:rt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case oh:rt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:rt("WebGLState: Invalid blending: ",H);break}S=null,v=null,b=null,T=null,x.set(0,0,0),E=0,m=H,C=At}return}Me=Me||Re,ce=ce||he,Pe=Pe||De,(Re!==y||Me!==A)&&(n.blendEquationSeparate(Je[Re],Je[Me]),y=Re,A=Me),(he!==S||De!==v||ce!==b||Pe!==T)&&(n.blendFuncSeparate(oe[he],oe[De],oe[ce],oe[Pe]),S=he,v=De,b=ce,T=Pe),(Ue.equals(x)===!1||ht!==E)&&(n.blendColor(Ue.r,Ue.g,Ue.b,ht),x.copy(Ue),E=ht),m=H,C=!1}function ue(H,Re){H.side===Ot?Se(n.CULL_FACE):ie(n.CULL_FACE);let he=H.side===Zt;Re&&(he=!he),K(he),H.blending===ss&&H.transparent===!1?pe(Gn):pe(H.blending,H.blendEquation,H.blendSrc,H.blendDst,H.blendEquationAlpha,H.blendSrcAlpha,H.blendDstAlpha,H.blendColor,H.blendAlpha,H.premultipliedAlpha),r.setFunc(H.depthFunc),r.setTest(H.depthTest),r.setMask(H.depthWrite),s.setMask(H.colorWrite);let De=H.stencilWrite;o.setTest(De),De&&(o.setMask(H.stencilWriteMask),o.setFunc(H.stencilFunc,H.stencilRef,H.stencilFuncMask),o.setOp(H.stencilFail,H.stencilZFail,H.stencilZPass)),me(H.polygonOffset,H.polygonOffsetFactor,H.polygonOffsetUnits),H.alphaToCoverage===!0?ie(n.SAMPLE_ALPHA_TO_COVERAGE):Se(n.SAMPLE_ALPHA_TO_COVERAGE)}function K(H){R!==H&&(H?n.frontFace(n.CW):n.frontFace(n.CCW),R=H)}function Q(H){H!==Wu?(ie(n.CULL_FACE),H!==N&&(H===sh?n.cullFace(n.BACK):H===Xu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Se(n.CULL_FACE),N=H}function ye(H){H!==L&&(U&&n.lineWidth(H),L=H)}function me(H,Re,he){H?(ie(n.POLYGON_OFFSET_FILL),(P!==Re||k!==he)&&(P=Re,k=he,r.getReversed()&&(Re=-Re),n.polygonOffset(Re,he))):Se(n.POLYGON_OFFSET_FILL)}function Ee(H){H?ie(n.SCISSOR_TEST):Se(n.SCISSOR_TEST)}function Be(H){H===void 0&&(H=n.TEXTURE0+Y-1),q!==H&&(n.activeTexture(H),q=H)}function F(H,Re,he){he===void 0&&(q===null?he=n.TEXTURE0+Y-1:he=q);let De=j[he];De===void 0&&(De={type:void 0,texture:void 0},j[he]=De),(De.type!==H||De.texture!==Re)&&(q!==he&&(n.activeTexture(he),q=he),n.bindTexture(H,Re||X[H]),De.type=H,De.texture=Re)}function tt(){let H=j[q];H!==void 0&&H.type!==void 0&&(n.bindTexture(H.type,null),H.type=void 0,H.texture=void 0)}function nt(){try{n.compressedTexImage2D(...arguments)}catch(H){rt("WebGLState:",H)}}function D(){try{n.compressedTexImage3D(...arguments)}catch(H){rt("WebGLState:",H)}}function _(){try{n.texSubImage2D(...arguments)}catch(H){rt("WebGLState:",H)}}function W(){try{n.texSubImage3D(...arguments)}catch(H){rt("WebGLState:",H)}}function B(){try{n.compressedTexSubImage2D(...arguments)}catch(H){rt("WebGLState:",H)}}function J(){try{n.compressedTexSubImage3D(...arguments)}catch(H){rt("WebGLState:",H)}}function Z(){try{n.texStorage2D(...arguments)}catch(H){rt("WebGLState:",H)}}function re(){try{n.texStorage3D(...arguments)}catch(H){rt("WebGLState:",H)}}function $(){try{n.texImage2D(...arguments)}catch(H){rt("WebGLState:",H)}}function le(){try{n.texImage3D(...arguments)}catch(H){rt("WebGLState:",H)}}function Te(H){return d[H]!==void 0?d[H]:n.getParameter(H)}function Ge(H,Re){d[H]!==Re&&(n.pixelStorei(H,Re),d[H]=Re)}function Ie(H){Ne.equals(H)===!1&&(n.scissor(H.x,H.y,H.z,H.w),Ne.copy(H))}function Fe(H){Xe.equals(H)===!1&&(n.viewport(H.x,H.y,H.z,H.w),Xe.copy(H))}function qe(H,Re){let he=c.get(Re);he===void 0&&(he=new WeakMap,c.set(Re,he));let De=he.get(H);De===void 0&&(De=n.getUniformBlockIndex(Re,H.name),he.set(H,De))}function Qe(H,Re){let De=c.get(Re).get(H);l.get(Re)!==De&&(n.uniformBlockBinding(Re,De,H.__bindingPointIndex),l.set(Re,De))}function lt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),r.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},q=null,j={},h={},p=new WeakMap,g=[],M=null,f=!1,m=null,y=null,S=null,v=null,A=null,b=null,T=null,x=new Le(0,0,0),E=0,C=!1,R=null,N=null,L=null,P=null,k=null,Ne.set(0,0,n.canvas.width,n.canvas.height),Xe.set(0,0,n.canvas.width,n.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:ie,disable:Se,bindFramebuffer:Ye,drawBuffers:be,useProgram:et,setBlending:pe,setMaterial:ue,setFlipSided:K,setCullFace:Q,setLineWidth:ye,setPolygonOffset:me,setScissorTest:Ee,activeTexture:Be,bindTexture:F,unbindTexture:tt,compressedTexImage2D:nt,compressedTexImage3D:D,texImage2D:$,texImage3D:le,pixelStorei:Ge,getParameter:Te,updateUBOMapping:qe,uniformBlockBinding:Qe,texStorage2D:Z,texStorage3D:re,texSubImage2D:_,texSubImage3D:W,compressedTexSubImage2D:B,compressedTexSubImage3D:J,scissor:Ie,viewport:Fe,reset:lt}}function Iv(n,e,t,i,a,s,r){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new xe,u=new WeakMap,d=new Set,h,p=new WeakMap,g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function M(D,_){return g?new OffscreenCanvas(D,_):Bs("canvas")}function f(D,_,W){let B=1,J=nt(D);if((J.width>W||J.height>W)&&(B=W/Math.max(J.width,J.height)),B<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){let Z=Math.floor(B*J.width),re=Math.floor(B*J.height);h===void 0&&(h=M(Z,re));let $=_?M(Z,re):h;return $.width=Z,$.height=re,$.getContext("2d").drawImage(D,0,0,Z,re),ot("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+Z+"x"+re+")."),$}else return"data"in D&&ot("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),D;return D}function m(D){return D.generateMipmaps}function y(D){n.generateMipmap(D)}function S(D){return D.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?n.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function v(D,_,W,B,J,Z=!1){if(D!==null){if(n[D]!==void 0)return n[D];ot("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let re;B&&(re=e.get("EXT_texture_norm16"),re||ot("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=_;if(_===n.RED&&(W===n.FLOAT&&($=n.R32F),W===n.HALF_FLOAT&&($=n.R16F),W===n.UNSIGNED_BYTE&&($=n.R8),W===n.UNSIGNED_SHORT&&re&&($=re.R16_EXT),W===n.SHORT&&re&&($=re.R16_SNORM_EXT)),_===n.RED_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.R8UI),W===n.UNSIGNED_SHORT&&($=n.R16UI),W===n.UNSIGNED_INT&&($=n.R32UI),W===n.BYTE&&($=n.R8I),W===n.SHORT&&($=n.R16I),W===n.INT&&($=n.R32I)),_===n.RG&&(W===n.FLOAT&&($=n.RG32F),W===n.HALF_FLOAT&&($=n.RG16F),W===n.UNSIGNED_BYTE&&($=n.RG8),W===n.UNSIGNED_SHORT&&re&&($=re.RG16_EXT),W===n.SHORT&&re&&($=re.RG16_SNORM_EXT)),_===n.RG_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.RG8UI),W===n.UNSIGNED_SHORT&&($=n.RG16UI),W===n.UNSIGNED_INT&&($=n.RG32UI),W===n.BYTE&&($=n.RG8I),W===n.SHORT&&($=n.RG16I),W===n.INT&&($=n.RG32I)),_===n.RGB_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.RGB8UI),W===n.UNSIGNED_SHORT&&($=n.RGB16UI),W===n.UNSIGNED_INT&&($=n.RGB32UI),W===n.BYTE&&($=n.RGB8I),W===n.SHORT&&($=n.RGB16I),W===n.INT&&($=n.RGB32I)),_===n.RGBA_INTEGER&&(W===n.UNSIGNED_BYTE&&($=n.RGBA8UI),W===n.UNSIGNED_SHORT&&($=n.RGBA16UI),W===n.UNSIGNED_INT&&($=n.RGBA32UI),W===n.BYTE&&($=n.RGBA8I),W===n.SHORT&&($=n.RGBA16I),W===n.INT&&($=n.RGBA32I)),_===n.RGB&&(W===n.UNSIGNED_SHORT&&re&&($=re.RGB16_EXT),W===n.SHORT&&re&&($=re.RGB16_SNORM_EXT),W===n.UNSIGNED_INT_5_9_9_9_REV&&($=n.RGB9_E5),W===n.UNSIGNED_INT_10F_11F_11F_REV&&($=n.R11F_G11F_B10F)),_===n.RGBA){let le=Z?Os:St.getTransfer(J);W===n.FLOAT&&($=n.RGBA32F),W===n.HALF_FLOAT&&($=n.RGBA16F),W===n.UNSIGNED_BYTE&&($=le===Pt?n.SRGB8_ALPHA8:n.RGBA8),W===n.UNSIGNED_SHORT&&re&&($=re.RGBA16_EXT),W===n.SHORT&&re&&($=re.RGBA16_SNORM_EXT),W===n.UNSIGNED_SHORT_4_4_4_4&&($=n.RGBA4),W===n.UNSIGNED_SHORT_5_5_5_1&&($=n.RGB5_A1)}return($===n.R16F||$===n.R32F||$===n.RG16F||$===n.RG32F||$===n.RGBA16F||$===n.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function A(D,_){let W;return D?_===null||_===ni||_===os?W=n.DEPTH24_STENCIL8:_===Vn?W=n.DEPTH32F_STENCIL8:_===rs&&(W=n.DEPTH24_STENCIL8,ot("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===ni||_===os?W=n.DEPTH_COMPONENT24:_===Vn?W=n.DEPTH_COMPONENT32F:_===rs&&(W=n.DEPTH_COMPONENT16),W}function b(D,_){return m(D)===!0||D.isFramebufferTexture&&D.minFilter!==hn&&D.minFilter!==dn?Math.log2(Math.max(_.width,_.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?_.mipmaps.length:1}function T(D){let _=D.target;_.removeEventListener("dispose",T),E(_),_.isVideoTexture&&u.delete(_),_.isHTMLTexture&&d.delete(_)}function x(D){let _=D.target;_.removeEventListener("dispose",x),R(_)}function E(D){let _=i.get(D);if(_.__webglInit===void 0)return;let W=D.source,B=p.get(W);if(B){let J=B[_.__cacheKey];J.usedTimes--,J.usedTimes===0&&C(D),Object.keys(B).length===0&&p.delete(W)}i.remove(D)}function C(D){let _=i.get(D);n.deleteTexture(_.__webglTexture);let W=D.source,B=p.get(W);delete B[_.__cacheKey],r.memory.textures--}function R(D){let _=i.get(D);if(D.depthTexture&&(D.depthTexture.dispose(),i.remove(D.depthTexture)),D.isWebGLCubeRenderTarget)for(let B=0;B<6;B++){if(Array.isArray(_.__webglFramebuffer[B]))for(let J=0;J<_.__webglFramebuffer[B].length;J++)n.deleteFramebuffer(_.__webglFramebuffer[B][J]);else n.deleteFramebuffer(_.__webglFramebuffer[B]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[B])}else{if(Array.isArray(_.__webglFramebuffer))for(let B=0;B<_.__webglFramebuffer.length;B++)n.deleteFramebuffer(_.__webglFramebuffer[B]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let B=0;B<_.__webglColorRenderbuffer.length;B++)_.__webglColorRenderbuffer[B]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[B]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let W=D.textures;for(let B=0,J=W.length;B<J;B++){let Z=i.get(W[B]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),r.memory.textures--),i.remove(W[B])}i.remove(D)}let N=0;function L(){N=0}function P(){return N}function k(D){N=D}function Y(){let D=N;return D>=a.maxTextures&&ot("WebGLTextures: Trying to use "+(D+1)+" texture units while this GPU supports only "+a.maxTextures),N+=1,D}function U(D){let _=[];return _.push(D.wrapS),_.push(D.wrapT),_.push(D.wrapR||0),_.push(D.magFilter),_.push(D.minFilter),_.push(D.anisotropy),_.push(D.internalFormat),_.push(D.format),_.push(D.type),_.push(D.generateMipmaps),_.push(D.premultiplyAlpha),_.push(D.flipY),_.push(D.unpackAlignment),_.push(D.colorSpace),_.join()}function V(D,_){let W=i.get(D);if(D.isVideoTexture&&F(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&W.__version!==D.version){let B=D.image;if(B===null)ot("WebGLRenderer: Texture marked for update but no image data found.");else if(B.complete===!1)ot("WebGLRenderer: Texture marked for update but image is incomplete");else{Se(W,D,_);return}}else D.isExternalTexture&&(W.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,W.__webglTexture,n.TEXTURE0+_)}function z(D,_){let W=i.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&W.__version!==D.version){Se(W,D,_);return}else D.isExternalTexture&&(W.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,W.__webglTexture,n.TEXTURE0+_)}function q(D,_){let W=i.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&W.__version!==D.version){Se(W,D,_);return}t.bindTexture(n.TEXTURE_3D,W.__webglTexture,n.TEXTURE0+_)}function j(D,_){let W=i.get(D);if(D.isCubeDepthTexture!==!0&&D.version>0&&W.__version!==D.version){Ye(W,D,_);return}t.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture,n.TEXTURE0+_)}let ee={[Va]:n.REPEAT,[li]:n.CLAMP_TO_EDGE,[Co]:n.MIRRORED_REPEAT},fe={[hn]:n.NEAREST,[fd]:n.NEAREST_MIPMAP_NEAREST,[Sr]:n.NEAREST_MIPMAP_LINEAR,[dn]:n.LINEAR,[nl]:n.LINEAR_MIPMAP_NEAREST,[$i]:n.LINEAR_MIPMAP_LINEAR},Ne={[xd]:n.NEVER,[bd]:n.ALWAYS,[vd]:n.LESS,[Gl]:n.LEQUAL,[_d]:n.EQUAL,[Vl]:n.GEQUAL,[yd]:n.GREATER,[Md]:n.NOTEQUAL};function Xe(D,_){if(_.type===Vn&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===dn||_.magFilter===nl||_.magFilter===Sr||_.magFilter===$i||_.minFilter===dn||_.minFilter===nl||_.minFilter===Sr||_.minFilter===$i)&&ot("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(D,n.TEXTURE_WRAP_S,ee[_.wrapS]),n.texParameteri(D,n.TEXTURE_WRAP_T,ee[_.wrapT]),(D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY)&&n.texParameteri(D,n.TEXTURE_WRAP_R,ee[_.wrapR]),n.texParameteri(D,n.TEXTURE_MAG_FILTER,fe[_.magFilter]),n.texParameteri(D,n.TEXTURE_MIN_FILTER,fe[_.minFilter]),_.compareFunction&&(n.texParameteri(D,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(D,n.TEXTURE_COMPARE_FUNC,Ne[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===hn||_.minFilter!==Sr&&_.minFilter!==$i||_.type===Vn&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");n.texParameterf(D,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,a.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function at(D,_){let W=!1;D.__webglInit===void 0&&(D.__webglInit=!0,_.addEventListener("dispose",T));let B=_.source,J=p.get(B);J===void 0&&(J={},p.set(B,J));let Z=U(_);if(Z!==D.__cacheKey){J[Z]===void 0&&(J[Z]={texture:n.createTexture(),usedTimes:0},r.memory.textures++,W=!0),J[Z].usedTimes++;let re=J[D.__cacheKey];re!==void 0&&(J[D.__cacheKey].usedTimes--,re.usedTimes===0&&C(_)),D.__cacheKey=Z,D.__webglTexture=J[Z].texture}return W}function X(D,_,W){return Math.floor(Math.floor(D/W)/_)}function ie(D,_,W,B){let Z=D.updateRanges;if(Z.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,_.width,_.height,W,B,_.data);else{Z.sort((Ge,Ie)=>Ge.start-Ie.start);let re=0;for(let Ge=1;Ge<Z.length;Ge++){let Ie=Z[re],Fe=Z[Ge],qe=Ie.start+Ie.count,Qe=X(Fe.start,_.width,4),lt=X(Ie.start,_.width,4);Fe.start<=qe+1&&Qe===lt&&X(Fe.start+Fe.count-1,_.width,4)===Qe?Ie.count=Math.max(Ie.count,Fe.start+Fe.count-Ie.start):(++re,Z[re]=Fe)}Z.length=re+1;let $=t.getParameter(n.UNPACK_ROW_LENGTH),le=t.getParameter(n.UNPACK_SKIP_PIXELS),Te=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,_.width);for(let Ge=0,Ie=Z.length;Ge<Ie;Ge++){let Fe=Z[Ge],qe=Math.floor(Fe.start/4),Qe=Math.ceil(Fe.count/4),lt=qe%_.width,H=Math.floor(qe/_.width),Re=Qe,he=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,lt),t.pixelStorei(n.UNPACK_SKIP_ROWS,H),t.texSubImage2D(n.TEXTURE_2D,0,lt,H,Re,he,W,B,_.data)}D.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,$),t.pixelStorei(n.UNPACK_SKIP_PIXELS,le),t.pixelStorei(n.UNPACK_SKIP_ROWS,Te)}}function Se(D,_,W){let B=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(B=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(B=n.TEXTURE_3D);let J=at(D,_),Z=_.source;t.bindTexture(B,D.__webglTexture,n.TEXTURE0+W);let re=i.get(Z);if(Z.version!==re.__version||J===!0){if(t.activeTexture(n.TEXTURE0+W),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){let he=St.getPrimaries(St.workingColorSpace),De=_.colorSpace===Di?null:St.getPrimaries(_.colorSpace),Me=_.colorSpace===Di||he===De?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me)}t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment);let le=f(_.image,!1,a.maxTextureSize);le=tt(_,le);let Te=s.convert(_.format,_.colorSpace),Ge=s.convert(_.type),Ie=v(_.internalFormat,Te,Ge,_.normalized,_.colorSpace,_.isVideoTexture);Xe(B,_);let Fe,qe=_.mipmaps,Qe=_.isVideoTexture!==!0,lt=re.__version===void 0||J===!0,H=Z.dataReady,Re=b(_,le);if(_.isDepthTexture)Ie=A(_.format===Qi,_.type),lt&&(Qe?t.texStorage2D(n.TEXTURE_2D,1,Ie,le.width,le.height):t.texImage2D(n.TEXTURE_2D,0,Ie,le.width,le.height,0,Te,Ge,null));else if(_.isDataTexture)if(qe.length>0){Qe&&lt&&t.texStorage2D(n.TEXTURE_2D,Re,Ie,qe[0].width,qe[0].height);for(let he=0,De=qe.length;he<De;he++)Fe=qe[he],Qe?H&&t.texSubImage2D(n.TEXTURE_2D,he,0,0,Fe.width,Fe.height,Te,Ge,Fe.data):t.texImage2D(n.TEXTURE_2D,he,Ie,Fe.width,Fe.height,0,Te,Ge,Fe.data);_.generateMipmaps=!1}else Qe?(lt&&t.texStorage2D(n.TEXTURE_2D,Re,Ie,le.width,le.height),H&&ie(_,le,Te,Ge)):t.texImage2D(n.TEXTURE_2D,0,Ie,le.width,le.height,0,Te,Ge,le.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){Qe&&lt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Re,Ie,qe[0].width,qe[0].height,le.depth);for(let he=0,De=qe.length;he<De;he++)if(Fe=qe[he],_.format!==Hn)if(Te!==null)if(Qe){if(H)if(_.layerUpdates.size>0){let Me=wh(Fe.width,Fe.height,_.format,_.type);for(let ce of _.layerUpdates){let Pe=Fe.data.subarray(ce*Me/Fe.data.BYTES_PER_ELEMENT,(ce+1)*Me/Fe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,he,0,0,ce,Fe.width,Fe.height,1,Te,Pe)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,he,0,0,0,Fe.width,Fe.height,le.depth,Te,Fe.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,he,Ie,Fe.width,Fe.height,le.depth,0,Fe.data,0,0);else ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Qe?H&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,he,0,0,0,Fe.width,Fe.height,le.depth,Te,Ge,Fe.data):t.texImage3D(n.TEXTURE_2D_ARRAY,he,Ie,Fe.width,Fe.height,le.depth,0,Te,Ge,Fe.data);_.layerUpdates.size>0&&_.clearLayerUpdates()}else{Qe&&lt&&t.texStorage2D(n.TEXTURE_2D,Re,Ie,qe[0].width,qe[0].height);for(let he=0,De=qe.length;he<De;he++)Fe=qe[he],_.format!==Hn?Te!==null?Qe?H&&t.compressedTexSubImage2D(n.TEXTURE_2D,he,0,0,Fe.width,Fe.height,Te,Fe.data):t.compressedTexImage2D(n.TEXTURE_2D,he,Ie,Fe.width,Fe.height,0,Fe.data):ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Qe?H&&t.texSubImage2D(n.TEXTURE_2D,he,0,0,Fe.width,Fe.height,Te,Ge,Fe.data):t.texImage2D(n.TEXTURE_2D,he,Ie,Fe.width,Fe.height,0,Te,Ge,Fe.data)}else if(_.isDataArrayTexture)if(Qe){if(lt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Re,Ie,le.width,le.height,le.depth),H)if(_.layerUpdates.size>0){let he=wh(le.width,le.height,_.format,_.type);for(let De of _.layerUpdates){let Me=le.data.subarray(De*he/le.data.BYTES_PER_ELEMENT,(De+1)*he/le.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,De,le.width,le.height,1,Te,Ge,Me)}_.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,le.width,le.height,le.depth,Te,Ge,le.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ie,le.width,le.height,le.depth,0,Te,Ge,le.data);else if(_.isData3DTexture)Qe?(lt&&t.texStorage3D(n.TEXTURE_3D,Re,Ie,le.width,le.height,le.depth),H&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,le.width,le.height,le.depth,Te,Ge,le.data)):t.texImage3D(n.TEXTURE_3D,0,Ie,le.width,le.height,le.depth,0,Te,Ge,le.data);else if(_.isFramebufferTexture){if(lt)if(Qe)t.texStorage2D(n.TEXTURE_2D,Re,Ie,le.width,le.height);else{let he=le.width,De=le.height;for(let Me=0;Me<Re;Me++)t.texImage2D(n.TEXTURE_2D,Me,Ie,he,De,0,Te,Ge,null),he>>=1,De>>=1}}else if(_.isHTMLTexture){if("texElementImage2D"in n){let he=n.canvas;if(he.hasAttribute("layoutsubtree")||he.setAttribute("layoutsubtree","true"),le.parentNode!==he){he.appendChild(le),d.add(_),he.onpaint=De=>{let Me=De.changedElements;for(let ce of d)Me.includes(ce.image)&&(ce.needsUpdate=!0)},he.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,le);else{let Me=n.RGBA,ce=n.RGBA,Pe=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Me,ce,Pe,le)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(qe.length>0){if(Qe&&lt){let he=nt(qe[0]);t.texStorage2D(n.TEXTURE_2D,Re,Ie,he.width,he.height)}for(let he=0,De=qe.length;he<De;he++)Fe=qe[he],Qe?H&&t.texSubImage2D(n.TEXTURE_2D,he,0,0,Te,Ge,Fe):t.texImage2D(n.TEXTURE_2D,he,Ie,Te,Ge,Fe);_.generateMipmaps=!1}else if(Qe){if(lt){let he=nt(le);t.texStorage2D(n.TEXTURE_2D,Re,Ie,he.width,he.height)}H&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Te,Ge,le)}else t.texImage2D(n.TEXTURE_2D,0,Ie,Te,Ge,le);m(_)&&y(B),re.__version=Z.version,_.onUpdate&&_.onUpdate(_)}D.__version=_.version}function Ye(D,_,W){if(_.image.length!==6)return;let B=at(D,_),J=_.source;t.bindTexture(n.TEXTURE_CUBE_MAP,D.__webglTexture,n.TEXTURE0+W);let Z=i.get(J);if(J.version!==Z.__version||B===!0){t.activeTexture(n.TEXTURE0+W);let re=St.getPrimaries(St.workingColorSpace),$=_.colorSpace===Di?null:St.getPrimaries(_.colorSpace),le=_.colorSpace===Di||re===$?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,le);let Te=_.isCompressedTexture||_.image[0].isCompressedTexture,Ge=_.image[0]&&_.image[0].isDataTexture,Ie=[];for(let ce=0;ce<6;ce++)!Te&&!Ge?Ie[ce]=f(_.image[ce],!0,a.maxCubemapSize):Ie[ce]=Ge?_.image[ce].image:_.image[ce],Ie[ce]=tt(_,Ie[ce]);let Fe=Ie[0],qe=s.convert(_.format,_.colorSpace),Qe=s.convert(_.type),lt=v(_.internalFormat,qe,Qe,_.normalized,_.colorSpace),H=_.isVideoTexture!==!0,Re=Z.__version===void 0||B===!0,he=J.dataReady,De=b(_,Fe);Xe(n.TEXTURE_CUBE_MAP,_);let Me;if(Te){H&&Re&&t.texStorage2D(n.TEXTURE_CUBE_MAP,De,lt,Fe.width,Fe.height);for(let ce=0;ce<6;ce++){Me=Ie[ce].mipmaps;for(let Pe=0;Pe<Me.length;Pe++){let Ue=Me[Pe];_.format!==Hn?qe!==null?H?he&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,0,0,Ue.width,Ue.height,qe,Ue.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,lt,Ue.width,Ue.height,0,Ue.data):ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):H?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,0,0,Ue.width,Ue.height,qe,Qe,Ue.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,lt,Ue.width,Ue.height,0,qe,Qe,Ue.data)}}}else{if(Me=_.mipmaps,H&&Re){Me.length>0&&De++;let ce=nt(Ie[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,De,lt,ce.width,ce.height)}for(let ce=0;ce<6;ce++)if(Ge){H?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,0,0,Ie[ce].width,Ie[ce].height,qe,Qe,Ie[ce].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,lt,Ie[ce].width,Ie[ce].height,0,qe,Qe,Ie[ce].data);for(let Pe=0;Pe<Me.length;Pe++){let ht=Me[Pe].image[ce].image;H?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,0,0,ht.width,ht.height,qe,Qe,ht.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,lt,ht.width,ht.height,0,qe,Qe,ht.data)}}else{H?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,0,0,qe,Qe,Ie[ce]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,lt,qe,Qe,Ie[ce]);for(let Pe=0;Pe<Me.length;Pe++){let Ue=Me[Pe];H?he&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,0,0,qe,Qe,Ue.image[ce]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,lt,qe,Qe,Ue.image[ce])}}}m(_)&&y(n.TEXTURE_CUBE_MAP),Z.__version=J.version,_.onUpdate&&_.onUpdate(_)}D.__version=_.version}function be(D,_,W,B,J,Z){let re=s.convert(W.format,W.colorSpace),$=s.convert(W.type),le=v(W.internalFormat,re,$,W.normalized,W.colorSpace),Te=i.get(_),Ge=i.get(W);if(Ge.__renderTarget=_,!Te.__hasExternalTextures){let Ie=Math.max(1,_.width>>Z),Fe=Math.max(1,_.height>>Z);J===n.TEXTURE_3D||J===n.TEXTURE_2D_ARRAY?t.texImage3D(J,Z,le,Ie,Fe,_.depth,0,re,$,null):t.texImage2D(J,Z,le,Ie,Fe,0,re,$,null)}t.bindFramebuffer(n.FRAMEBUFFER,D),Be(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,B,J,Ge.__webglTexture,0,Ee(_)):(J===n.TEXTURE_2D||J>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,B,J,Ge.__webglTexture,Z),t.bindFramebuffer(n.FRAMEBUFFER,null)}function et(D,_,W){if(n.bindRenderbuffer(n.RENDERBUFFER,D),_.depthBuffer){let B=_.depthTexture,J=B&&B.isDepthTexture?B.type:null,Z=A(_.stencilBuffer,J),re=_.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Be(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ee(_),Z,_.width,_.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ee(_),Z,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,Z,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,re,n.RENDERBUFFER,D)}else{let B=_.textures;for(let J=0;J<B.length;J++){let Z=B[J],re=s.convert(Z.format,Z.colorSpace),$=s.convert(Z.type),le=v(Z.internalFormat,re,$,Z.normalized,Z.colorSpace);Be(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ee(_),le,_.width,_.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ee(_),le,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,le,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Je(D,_,W){let B=_.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,D),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let J=i.get(_.depthTexture);if(J.__renderTarget=_,(!J.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),B){if(J.__webglInit===void 0&&(J.__webglInit=!0,_.depthTexture.addEventListener("dispose",T)),J.__webglTexture===void 0){J.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),Xe(n.TEXTURE_CUBE_MAP,_.depthTexture);let Te=s.convert(_.depthTexture.format),Ge=s.convert(_.depthTexture.type),Ie;_.depthTexture.format===hi?Ie=n.DEPTH_COMPONENT24:_.depthTexture.format===Qi&&(Ie=n.DEPTH24_STENCIL8);for(let Fe=0;Fe<6;Fe++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Fe,0,Ie,_.width,_.height,0,Te,Ge,null)}}else V(_.depthTexture,0);let Z=J.__webglTexture,re=Ee(_),$=B?n.TEXTURE_CUBE_MAP_POSITIVE_X+W:n.TEXTURE_2D,le=_.depthTexture.format===Qi?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(_.depthTexture.format===hi)Be(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,$,Z,0,re):n.framebufferTexture2D(n.FRAMEBUFFER,le,$,Z,0);else if(_.depthTexture.format===Qi)Be(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,$,Z,0,re):n.framebufferTexture2D(n.FRAMEBUFFER,le,$,Z,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function oe(D){let _=i.get(D),W=D.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==D.depthTexture){let B=D.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),B){let J=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,B.removeEventListener("dispose",J)};B.addEventListener("dispose",J),_.__depthDisposeCallback=J}_.__boundDepthTexture=B}if(D.depthTexture&&!_.__autoAllocateDepthBuffer)if(W)for(let B=0;B<6;B++)Je(_.__webglFramebuffer[B],D,B);else{let B=D.texture.mipmaps;B&&B.length>0?Je(_.__webglFramebuffer[0],D,0):Je(_.__webglFramebuffer,D,0)}else if(W){_.__webglDepthbuffer=[];for(let B=0;B<6;B++)if(t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[B]),_.__webglDepthbuffer[B]===void 0)_.__webglDepthbuffer[B]=n.createRenderbuffer(),et(_.__webglDepthbuffer[B],D,!1);else{let J=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=_.__webglDepthbuffer[B];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,Z)}}else{let B=D.texture.mipmaps;if(B&&B.length>0?t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=n.createRenderbuffer(),et(_.__webglDepthbuffer,D,!1);else{let J=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=_.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,Z)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function pe(D,_,W){let B=i.get(D);_!==void 0&&be(B.__webglFramebuffer,D,D.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),W!==void 0&&oe(D)}function ue(D){let _=D.texture,W=i.get(D),B=i.get(_);D.addEventListener("dispose",x);let J=D.textures,Z=D.isWebGLCubeRenderTarget===!0,re=J.length>1;if(re||(B.__webglTexture===void 0&&(B.__webglTexture=n.createTexture()),B.__version=_.version,r.memory.textures++),Z){W.__webglFramebuffer=[];for(let $=0;$<6;$++)if(_.mipmaps&&_.mipmaps.length>0){W.__webglFramebuffer[$]=[];for(let le=0;le<_.mipmaps.length;le++)W.__webglFramebuffer[$][le]=n.createFramebuffer()}else W.__webglFramebuffer[$]=n.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){W.__webglFramebuffer=[];for(let $=0;$<_.mipmaps.length;$++)W.__webglFramebuffer[$]=n.createFramebuffer()}else W.__webglFramebuffer=n.createFramebuffer();if(re)for(let $=0,le=J.length;$<le;$++){let Te=i.get(J[$]);Te.__webglTexture===void 0&&(Te.__webglTexture=n.createTexture(),r.memory.textures++)}if(D.samples>0&&Be(D)===!1){W.__webglMultisampledFramebuffer=n.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let $=0;$<J.length;$++){let le=J[$];W.__webglColorRenderbuffer[$]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,W.__webglColorRenderbuffer[$]);let Te=s.convert(le.format,le.colorSpace),Ge=s.convert(le.type),Ie=v(le.internalFormat,Te,Ge,le.normalized,le.colorSpace,D.isXRRenderTarget===!0),Fe=Ee(D);n.renderbufferStorageMultisample(n.RENDERBUFFER,Fe,Ie,D.width,D.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$,n.RENDERBUFFER,W.__webglColorRenderbuffer[$])}n.bindRenderbuffer(n.RENDERBUFFER,null),D.depthBuffer&&(W.__webglDepthRenderbuffer=n.createRenderbuffer(),et(W.__webglDepthRenderbuffer,D,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){t.bindTexture(n.TEXTURE_CUBE_MAP,B.__webglTexture),Xe(n.TEXTURE_CUBE_MAP,_);for(let $=0;$<6;$++)if(_.mipmaps&&_.mipmaps.length>0)for(let le=0;le<_.mipmaps.length;le++)be(W.__webglFramebuffer[$][le],D,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,le);else be(W.__webglFramebuffer[$],D,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);m(_)&&y(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(re){for(let $=0,le=J.length;$<le;$++){let Te=J[$],Ge=i.get(Te),Ie=n.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(Ie=D.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Ie,Ge.__webglTexture),Xe(Ie,Te),be(W.__webglFramebuffer,D,Te,n.COLOR_ATTACHMENT0+$,Ie,0),m(Te)&&y(Ie)}t.unbindTexture()}else{let $=n.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&($=D.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture($,B.__webglTexture),Xe($,_),_.mipmaps&&_.mipmaps.length>0)for(let le=0;le<_.mipmaps.length;le++)be(W.__webglFramebuffer[le],D,_,n.COLOR_ATTACHMENT0,$,le);else be(W.__webglFramebuffer,D,_,n.COLOR_ATTACHMENT0,$,0);m(_)&&y($),t.unbindTexture()}D.depthBuffer&&oe(D)}function K(D){let _=D.textures;for(let W=0,B=_.length;W<B;W++){let J=_[W];if(m(J)){let Z=S(D),re=i.get(J).__webglTexture;t.bindTexture(Z,re),y(Z),t.unbindTexture()}}}let Q=[],ye=[];function me(D){if(D.samples>0){if(Be(D)===!1){let _=D.textures,W=D.width,B=D.height,J=n.COLOR_BUFFER_BIT,Z=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,re=i.get(D),$=_.length>1;if($)for(let Te=0;Te<_.length;Te++)t.bindFramebuffer(n.FRAMEBUFFER,re.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,re.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,re.__webglMultisampledFramebuffer);let le=D.texture.mipmaps;le&&le.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,re.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,re.__webglFramebuffer);for(let Te=0;Te<_.length;Te++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(J|=n.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(J|=n.STENCIL_BUFFER_BIT)),$){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,re.__webglColorRenderbuffer[Te]);let Ge=i.get(_[Te]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ge,0)}n.blitFramebuffer(0,0,W,B,0,0,W,B,J,n.NEAREST),l===!0&&(Q.length=0,ye.length=0,Q.push(n.COLOR_ATTACHMENT0+Te),D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&(Q.push(Z),ye.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ye)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Q))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),$)for(let Te=0;Te<_.length;Te++){t.bindFramebuffer(n.FRAMEBUFFER,re.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.RENDERBUFFER,re.__webglColorRenderbuffer[Te]);let Ge=i.get(_[Te]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,re.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.TEXTURE_2D,Ge,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,re.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.storeMultisampledDepthBuffer===!1&&l){let _=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function Ee(D){return Math.min(a.maxSamples,D.samples)}function Be(D){let _=i.get(D);return D.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function F(D){let _=r.render.frame;u.get(D)!==_&&(u.set(D,_),D.update())}function tt(D,_){let W=D.colorSpace,B=D.format,J=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||W!==Us&&W!==Di&&(St.getTransfer(W)===Pt?(B!==Hn||J!==En)&&ot("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):rt("WebGLTextures: Unsupported texture color space:",W)),_}function nt(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(c.width=D.naturalWidth||D.width,c.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(c.width=D.displayWidth,c.height=D.displayHeight):(c.width=D.width,c.height=D.height),c}this.allocateTextureUnit=Y,this.resetTextureUnits=L,this.getTextureUnits=P,this.setTextureUnits=k,this.setTexture2D=V,this.setTexture2DArray=z,this.setTexture3D=q,this.setTextureCube=j,this.rebindTextures=pe,this.setupRenderTarget=ue,this.updateRenderTargetMipmap=K,this.updateMultisampleRenderTarget=me,this.setupDepthRenderbuffer=oe,this.setupFrameBufferTexture=be,this.useMultisampledRTT=Be,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Lv(n,e){function t(i,a=Di){let s,r=St.getTransfer(a);if(i===En)return n.UNSIGNED_BYTE;if(i===al)return n.UNSIGNED_SHORT_4_4_4_4;if(i===sl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===ph)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===mh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===dh)return n.BYTE;if(i===fh)return n.SHORT;if(i===rs)return n.UNSIGNED_SHORT;if(i===il)return n.INT;if(i===ni)return n.UNSIGNED_INT;if(i===Vn)return n.FLOAT;if(i===nn)return n.HALF_FLOAT;if(i===gh)return n.ALPHA;if(i===xh)return n.RGB;if(i===Hn)return n.RGBA;if(i===hi)return n.DEPTH_COMPONENT;if(i===Qi)return n.DEPTH_STENCIL;if(i===rl)return n.RED;if(i===ol)return n.RED_INTEGER;if(i===ea)return n.RG;if(i===ll)return n.RG_INTEGER;if(i===cl)return n.RGBA_INTEGER;if(i===Er||i===wr||i===Ar||i===Tr)if(r===Pt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===Er)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===wr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ar)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Tr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===Er)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===wr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ar)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Tr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===hl||i===ul||i===dl||i===fl)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===hl)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ul)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===dl)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===fl)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===pl||i===ml||i===gl||i===xl||i===vl||i===Cr||i===_l)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===pl||i===ml)return r===Pt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===gl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===xl)return s.COMPRESSED_R11_EAC;if(i===vl)return s.COMPRESSED_SIGNED_R11_EAC;if(i===Cr)return s.COMPRESSED_RG11_EAC;if(i===_l)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===yl||i===Ml||i===bl||i===Sl||i===El||i===wl||i===Al||i===Tl||i===Cl||i===Dl||i===Rl||i===Pl||i===Il||i===Ll)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===yl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ml)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===bl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Sl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===El)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===wl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Al)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Tl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Cl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Dl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Rl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Pl)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Il)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Ll)return r===Pt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Fl||i===Nl||i===Ul)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===Fl)return r===Pt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Nl)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ul)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ol||i===Bl||i===Dr||i===zl)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===Ol)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Bl)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Dr)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===zl)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===os?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Fv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Nv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Wh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Js(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new kt({vertexShader:Fv,fragmentShader:Nv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new yt(new Jt(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Xh=class extends ui{constructor(e,t){super();let i=this,a=null,s=1,r=null,o="local-floor",l=1,c=null,u=null,d=null,h=null,p=null,g=null,M=typeof XRWebGLBinding<"u",f=new Wh,m={},y=t.getContextAttributes(),S=null,v=null,A=[],b=[],T=new xe,x=null,E=null,C=new cn;C.viewport=new Ht;let R=new cn;R.viewport=new Ht;let N=[C,R],L=new $o,P=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let ie=A[X];return ie===void 0&&(ie=new ja,A[X]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(X){let ie=A[X];return ie===void 0&&(ie=new ja,A[X]=ie),ie.getGripSpace()},this.getHand=function(X){let ie=A[X];return ie===void 0&&(ie=new ja,A[X]=ie),ie.getHandSpace()};function Y(X){let ie=b.indexOf(X.inputSource);if(ie===-1)return;let Se=A[ie];Se!==void 0&&(Se.update(X.inputSource,X.frame,c||r),Se.dispatchEvent({type:X.type,data:X.inputSource}))}function U(){a.removeEventListener("select",Y),a.removeEventListener("selectstart",Y),a.removeEventListener("selectend",Y),a.removeEventListener("squeeze",Y),a.removeEventListener("squeezestart",Y),a.removeEventListener("squeezeend",Y),a.removeEventListener("end",U),a.removeEventListener("inputsourceschange",V);for(let X=0;X<A.length;X++){let ie=b[X];ie!==null&&(b[X]=null,A[X].disconnect(ie))}P=null,k=null,f.reset();for(let X in m)delete m[X];if(e.setRenderTarget(S),p=null,h=null,d=null,a=null,v=null,at.stop(),i.isPresenting=!1,e.setPixelRatio(x),e.setSize(T.width,T.height,!1),E!==null){let X=E.camera;X.fov=E.fov,X.zoom=E.zoom,X.updateProjectionMatrix(),E=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){s=X,i.isPresenting===!0&&ot("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,i.isPresenting===!0&&ot("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return d===null&&M&&(d=new XRWebGLBinding(a,t)),d},this.getFrame=function(){return g},this.getSession=function(){return a},this.setSession=async function(X){if(a=X,a!==null){if(S=e.getRenderTarget(),a.addEventListener("select",Y),a.addEventListener("selectstart",Y),a.addEventListener("selectend",Y),a.addEventListener("squeeze",Y),a.addEventListener("squeezestart",Y),a.addEventListener("squeezeend",Y),a.addEventListener("end",U),a.addEventListener("inputsourceschange",V),y.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(T),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let Se=null,Ye=null,be=null;y.depth&&(be=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Se=y.stencil?Qi:hi,Ye=y.stencil?os:ni);let et={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:s};d=this.getBinding(),h=d.createProjectionLayer(et),a.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),v=new qt(h.textureWidth,h.textureHeight,{format:Hn,type:En,depthTexture:new Wi(h.textureWidth,h.textureHeight,Ye,void 0,void 0,void 0,void 0,void 0,void 0,Se),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let Se={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(a,t,Se),a.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),v=new qt(p.framebufferWidth,p.framebufferHeight,{format:Hn,type:En,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await a.requestReferenceSpace(o),at.setContext(a),at.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(a!==null)return a.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function V(X){for(let ie=0;ie<X.removed.length;ie++){let Se=X.removed[ie],Ye=b.indexOf(Se);Ye>=0&&(b[Ye]=null,A[Ye].disconnect(Se))}for(let ie=0;ie<X.added.length;ie++){let Se=X.added[ie],Ye=b.indexOf(Se);if(Ye===-1){for(let et=0;et<A.length;et++)if(et>=b.length){b.push(Se),Ye=et;break}else if(b[et]===null){b[et]=Se,Ye=et;break}if(Ye===-1)break}let be=A[Ye];be&&be.connect(Se)}}let z=new O,q=new O;function j(X,ie,Se){z.setFromMatrixPosition(ie.matrixWorld),q.setFromMatrixPosition(Se.matrixWorld);let Ye=z.distanceTo(q),be=ie.projectionMatrix.elements,et=Se.projectionMatrix.elements,Je=be[14]/(be[10]-1),oe=be[14]/(be[10]+1),pe=(be[9]+1)/be[5],ue=(be[9]-1)/be[5],K=(be[8]-1)/be[0],Q=(et[8]+1)/et[0],ye=Je*K,me=Je*Q,Ee=Ye/(-K+Q),Be=Ee*-K;if(ie.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Be),X.translateZ(Ee),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),be[10]===-1)X.projectionMatrix.copy(ie.projectionMatrix),X.projectionMatrixInverse.copy(ie.projectionMatrixInverse);else{let F=Je+Ee,tt=oe+Ee,nt=ye-Be,D=me+(Ye-Be),_=pe*oe/tt*F,W=ue*oe/tt*F;X.projectionMatrix.makePerspective(nt,D,_,W,F,tt),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function ee(X,ie){ie===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(ie.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(a===null)return;let ie=X.near,Se=X.far;f.texture!==null&&(f.depthNear>0&&(ie=f.depthNear),f.depthFar>0&&(Se=f.depthFar)),L.near=R.near=C.near=ie,L.far=R.far=C.far=Se,(P!==L.near||k!==L.far)&&(a.updateRenderState({depthNear:L.near,depthFar:L.far}),P=L.near,k=L.far),L.layers.mask=X.layers.mask|6,C.layers.mask=L.layers.mask&-5,R.layers.mask=L.layers.mask&-3;let Ye=X.parent,be=L.cameras;ee(L,Ye);for(let et=0;et<be.length;et++)ee(be[et],Ye);be.length===2?j(L,C,R):L.projectionMatrix.copy(C.projectionMatrix),E===null&&X.isPerspectiveCamera&&(E={camera:X,fov:X.fov,zoom:X.zoom}),fe(X,L,Ye)};function fe(X,ie,Se){Se===null?X.matrix.copy(ie.matrixWorld):(X.matrix.copy(Se.matrixWorld),X.matrix.invert(),X.matrix.multiply(ie.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(ie.projectionMatrix),X.projectionMatrixInverse.copy(ie.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=ks*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(h===null&&p===null))return l},this.setFoveation=function(X){l=X,h!==null&&(h.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(L)},this.getCameraTexture=function(X){return m[X]};let Ne=null;function Xe(X,ie){if(u=ie.getViewerPose(c||r),g=ie,u!==null){let Se=u.views;p!==null&&(e.setRenderTargetFramebuffer(v,p.framebuffer),e.setRenderTarget(v));let Ye=!1;Se.length!==L.cameras.length&&(L.cameras.length=0,Ye=!0);for(let oe=0;oe<Se.length;oe++){let pe=Se[oe],ue=null;if(p!==null)ue=p.getViewport(pe);else{let Q=d.getViewSubImage(h,pe);ue=Q.viewport,oe===0&&(e.setRenderTargetTextures(v,Q.colorTexture,Q.depthStencilTexture),e.setRenderTarget(v))}let K=N[oe];K===void 0&&(K=new cn,K.layers.enable(oe),K.viewport=new Ht,N[oe]=K),K.matrix.fromArray(pe.transform.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale),K.projectionMatrix.fromArray(pe.projectionMatrix),K.projectionMatrixInverse.copy(K.projectionMatrix).invert(),K.viewport.set(ue.x,ue.y,ue.width,ue.height),oe===0&&(L.matrix.copy(K.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Ye===!0&&L.cameras.push(K)}let be=a.enabledFeatures;if(be&&be.includes("depth-sensing")&&a.depthUsage=="gpu-optimized"&&M){d=i.getBinding();let oe=d.getDepthInformation(Se[0]);oe&&oe.isValid&&oe.texture&&f.init(oe,a.renderState)}if(be&&be.includes("camera-access")&&M){e.state.unbindTexture(),d=i.getBinding();for(let oe=0;oe<Se.length;oe++){let pe=Se[oe].camera;if(pe){let ue=m[pe];ue||(ue=new Js,m[pe]=ue);let K=d.getCameraImage(pe);ue.sourceTexture=K}}}}for(let Se=0;Se<A.length;Se++){let Ye=b[Se],be=A[Se];Ye!==null&&be!==void 0&&be.update(Ye,ie,c||r)}Ne&&Ne(X,ie),ie.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ie}),g=null}let at=new nf;at.setAnimationLoop(Xe),this.setAnimationLoop=function(X){Ne=X},this.dispose=function(){}}},Uv=new xt,cf=new ct;cf.set(-1,0,0,0,1,0,0,0,1);function Ov(n,e){function t(f,m){f.matrixAutoUpdate===!0&&f.updateMatrix(),m.value.copy(f.matrix)}function i(f,m){m.color.getRGB(f.fogColor.value,bh(n)),m.isFog?(f.fogNear.value=m.near,f.fogFar.value=m.far):m.isFogExp2&&(f.fogDensity.value=m.density)}function a(f,m,y,S,v){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?s(f,m):m.isMeshLambertMaterial?(s(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(s(f,m),d(f,m)):m.isMeshPhongMaterial?(s(f,m),u(f,m),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(s(f,m),h(f,m),m.isMeshPhysicalMaterial&&p(f,m,v)):m.isMeshMatcapMaterial?(s(f,m),g(f,m)):m.isMeshDepthMaterial?s(f,m):m.isMeshDistanceMaterial?(s(f,m),M(f,m)):m.isMeshNormalMaterial?s(f,m):m.isLineBasicMaterial?(r(f,m),m.isLineDashedMaterial&&o(f,m)):m.isPointsMaterial?l(f,m,y,S):m.isSpriteMaterial?c(f,m):m.isShadowMaterial?(f.color.value.copy(m.color),f.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(f,m){f.opacity.value=m.opacity,m.color&&f.diffuse.value.copy(m.color),m.emissive&&f.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(f.map.value=m.map,t(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,t(m.alphaMap,f.alphaMapTransform)),m.bumpMap&&(f.bumpMap.value=m.bumpMap,t(m.bumpMap,f.bumpMapTransform),f.bumpScale.value=m.bumpScale,m.side===Zt&&(f.bumpScale.value*=-1)),m.normalMap&&(f.normalMap.value=m.normalMap,t(m.normalMap,f.normalMapTransform),f.normalScale.value.copy(m.normalScale),m.side===Zt&&f.normalScale.value.negate()),m.displacementMap&&(f.displacementMap.value=m.displacementMap,t(m.displacementMap,f.displacementMapTransform),f.displacementScale.value=m.displacementScale,f.displacementBias.value=m.displacementBias),m.emissiveMap&&(f.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,f.emissiveMapTransform)),m.specularMap&&(f.specularMap.value=m.specularMap,t(m.specularMap,f.specularMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest);let y=e.get(m),S=y.envMap,v=y.envMapRotation;S&&(f.envMap.value=S,f.envMapRotation.value.setFromMatrix4(Uv.makeRotationFromEuler(v)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(cf),f.reflectivity.value=m.reflectivity,f.ior.value=m.ior,f.refractionRatio.value=m.refractionRatio),m.lightMap&&(f.lightMap.value=m.lightMap,f.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,f.lightMapTransform)),m.aoMap&&(f.aoMap.value=m.aoMap,f.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,f.aoMapTransform))}function r(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,m.map&&(f.map.value=m.map,t(m.map,f.mapTransform))}function o(f,m){f.dashSize.value=m.dashSize,f.totalSize.value=m.dashSize+m.gapSize,f.scale.value=m.scale}function l(f,m,y,S){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.size.value=m.size*y,f.scale.value=S*.5,m.map&&(f.map.value=m.map,t(m.map,f.uvTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,t(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function c(f,m){f.diffuse.value.copy(m.color),f.opacity.value=m.opacity,f.rotation.value=m.rotation,m.map&&(f.map.value=m.map,t(m.map,f.mapTransform)),m.alphaMap&&(f.alphaMap.value=m.alphaMap,t(m.alphaMap,f.alphaMapTransform)),m.alphaTest>0&&(f.alphaTest.value=m.alphaTest)}function u(f,m){f.specular.value.copy(m.specular),f.shininess.value=Math.max(m.shininess,1e-4)}function d(f,m){m.gradientMap&&(f.gradientMap.value=m.gradientMap)}function h(f,m){f.metalness.value=m.metalness,m.metalnessMap&&(f.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,f.metalnessMapTransform)),f.roughness.value=m.roughness,m.roughnessMap&&(f.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,f.roughnessMapTransform)),m.envMap&&(f.envMapIntensity.value=m.envMapIntensity)}function p(f,m,y){f.ior.value=m.ior,m.sheen>0&&(f.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),f.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(f.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,f.sheenColorMapTransform)),m.sheenRoughnessMap&&(f.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,f.sheenRoughnessMapTransform))),m.clearcoat>0&&(f.clearcoat.value=m.clearcoat,f.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(f.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,f.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(f.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Zt&&f.clearcoatNormalScale.value.negate())),m.dispersion>0&&(f.dispersion.value=m.dispersion),m.retroreflectivity>0&&(f.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(f.iridescence.value=m.iridescence,f.iridescenceIOR.value=m.iridescenceIOR,f.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(f.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,f.iridescenceMapTransform)),m.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),m.transmission>0&&(f.transmission.value=m.transmission,f.transmissionSamplerMap.value=y.texture,f.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(f.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,f.transmissionMapTransform)),f.thickness.value=m.thickness,m.thicknessMap&&(f.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=m.attenuationDistance,f.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(f.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(f.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=m.specularIntensity,f.specularColor.value.copy(m.specularColor),m.specularColorMap&&(f.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,f.specularColorMapTransform)),m.specularIntensityMap&&(f.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,f.specularIntensityMapTransform))}function g(f,m){m.matcap&&(f.matcap.value=m.matcap)}function M(f,m){let y=e.get(m).light;f.referencePosition.value.setFromMatrixPosition(y.matrixWorld),f.nearDistance.value=y.shadow.camera.near,f.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:a}}function Bv(n,e,t,i){let a={},s={},r=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,A){let b=A.program;i.uniformBlockBinding(v,b)}function c(v,A){let b=a[v.id];b===void 0&&(f(v),b=u(v),a[v.id]=b,v.addEventListener("dispose",y));let T=A.program;i.updateUBOMapping(v,T);let x=e.render.frame;s[v.id]!==x&&(h(v),s[v.id]=x)}function u(v){let A=d();v.__bindingPointIndex=A;let b=n.createBuffer(),T=v.__size,x=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,T,x),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,A,b),b}function d(){for(let v=0;v<o;v++)if(r.indexOf(v)===-1)return r.push(v),v;return rt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(v){let A=a[v.id],b=v.uniforms,T=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,A);for(let x=0,E=b.length;x<E;x++){let C=b[x];if(Array.isArray(C))for(let R=0,N=C.length;R<N;R++)p(C[R],x,R,T);else p(C,x,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(v,A,b,T){if(M(v,A,b,T)===!0){let x=v.__offset,E=v.value;if(Array.isArray(E)){let C=0;for(let R=0;R<E.length;R++){let N=E[R],L=m(N);g(N,v.__data,C),typeof N!="number"&&typeof N!="boolean"&&!N.isMatrix3&&!ArrayBuffer.isView(N)&&(C+=L.storage/Float32Array.BYTES_PER_ELEMENT)}}else g(E,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,x,v.__data)}}function g(v,A,b){typeof v=="number"||typeof v=="boolean"?A[0]=v:v.isMatrix3?(A[0]=v.elements[0],A[1]=v.elements[1],A[2]=v.elements[2],A[3]=0,A[4]=v.elements[3],A[5]=v.elements[4],A[6]=v.elements[5],A[7]=0,A[8]=v.elements[6],A[9]=v.elements[7],A[10]=v.elements[8],A[11]=0):ArrayBuffer.isView(v)?A.set(new v.constructor(v.buffer,v.byteOffset,A.length)):v.toArray(A,b)}function M(v,A,b,T){let x=v.value,E=A+"_"+b;if(T[E]===void 0)return typeof x=="number"||typeof x=="boolean"?T[E]=x:ArrayBuffer.isView(x)?T[E]=x.slice():T[E]=x.clone(),!0;{let C=T[E];if(typeof x=="number"||typeof x=="boolean"){if(C!==x)return T[E]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(C.equals(x)===!1)return C.copy(x),!0}}return!1}function f(v){let A=v.uniforms,b=0,T=16;for(let E=0,C=A.length;E<C;E++){let R=Array.isArray(A[E])?A[E]:[A[E]];for(let N=0,L=R.length;N<L;N++){let P=R[N],k=Array.isArray(P.value)?P.value:[P.value];for(let Y=0,U=k.length;Y<U;Y++){let V=k[Y],z=m(V),q=b%T,j=q%z.boundary,ee=q+j;b+=j,ee!==0&&T-ee<z.storage&&(b+=T-ee),P.__data=new Float32Array(z.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=b,b+=z.storage}}}let x=b%T;return x>0&&(b+=T-x),v.__size=b,v.__cache={},this}function m(v){let A={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(A.boundary=4,A.storage=4):v.isVector2?(A.boundary=8,A.storage=8):v.isVector3||v.isColor?(A.boundary=16,A.storage=12):v.isVector4?(A.boundary=16,A.storage=16):v.isMatrix3?(A.boundary=48,A.storage=48):v.isMatrix4?(A.boundary=64,A.storage=64):v.isTexture?ot("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(A.boundary=16,A.storage=v.byteLength):ot("WebGLRenderer: Unsupported uniform value type.",v),A}function y(v){let A=v.target;A.removeEventListener("dispose",y);let b=r.indexOf(A.__bindingPointIndex);r.splice(b,1),n.deleteBuffer(a[A.id]),delete a[A.id],delete s[A.id]}function S(){for(let v in a)n.deleteBuffer(a[v]);r=[],a={},s={}}return{bind:l,update:c,dispose:S}}var zv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),mi=null;function kv(){return mi===null&&(mi=new Xs(zv,16,16,ea,nn),mi.name="DFG_LUT",mi.minFilter=dn,mi.magFilter=dn,mi.wrapS=li,mi.wrapT=li,mi.generateMipmaps=!1,mi.needsUpdate=!0),mi}var ql=class{constructor(e={}){let{canvas:t=Sd(),context:i=null,depth:a=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:p=En}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=r;let M=p,f=new Set([cl,ll,ol]),m=new Set([En,ni,rs,os,al,sl]),y=new Uint32Array(4),S=new Int32Array(4),v=new O,A=null,b=null,T=[],x=[],E=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,R=!1,N=null,L=null,P=null,k=null;this._outputColorSpace=gn;let Y=0,U=0,V=null,z=-1,q=null,j=new Ht,ee=new Ht,fe=null,Ne=new Le(0),Xe=0,at=t.width,X=t.height,ie=1,Se=null,Ye=null,be=new Ht(0,0,at,X),et=new Ht(0,0,at,X),Je=!1,oe=new Ja,pe=!1,ue=!1,K=new xt,Q=new O,ye=new Ht,me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ee=!1;function Be(){return V===null?ie:1}let F=i;function tt(w,G){return t.getContext(w,G)}let nt,D,_,W,B,J,Z,re,$,le,Te,Ge,Ie,Fe,qe,Qe,lt,H,Re,he,De,Me,ce;try{let w={alpha:!0,depth:a,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"186"}`),t.addEventListener("webglcontextlost",ht,!1),t.addEventListener("webglcontextrestored",At,!1),t.addEventListener("webglcontextcreationerror",jt,!1),F===null){let G="webgl2";if(F=tt(G,w),F===null)throw tt(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Pe()}catch(w){throw t.removeEventListener("webglcontextlost",ht,!1),t.removeEventListener("webglcontextrestored",At,!1),t.removeEventListener("webglcontextcreationerror",jt,!1),rt("WebGLRenderer: "+w.message),w}function Pe(){nt=new jg(F),nt.init(),De=new Lv(F,nt),D=new Og(F,nt,e,De),_=new Pv(F,nt),D.reversedDepthBuffer&&h&&_.buffers.depth.setReversed(!0),L=F.createFramebuffer(),P=F.createFramebuffer(),k=F.createFramebuffer(),W=new Zg(F),B=new xv,J=new Iv(F,nt,_,B,D,De,W),Z=new qg(C),re=new $p(F),Me=new Ng(F,re),$=new Yg(F,re,W,Me),le=new $g(F,$,re,Me,W),H=new Kg(F,D,J),qe=new Bg(B),Te=new gv(C,Z,nt,D,Me,qe),Ge=new Ov(C,B),Ie=new _v,Fe=new wv(nt),lt=new Fg(C,Z,_,le,g,l),Qe=new Rv(C,le,D),ce=new Bv(F,W,D,_),Re=new Ug(F,nt,W),he=new Jg(F,nt,W),W.programs=Te.programs,C.capabilities=D,C.extensions=nt,C.properties=B,C.renderLists=Ie,C.shadowMap=Qe,C.state=_,C.info=W}M!==En&&(E=new ex(M,t.width,t.height,o,a,s));let Ue=new Xh(C,F);this.xr=Ue,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let w=nt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=nt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(w){w!==void 0&&(ie=w,this.setSize(at,X,!1))},this.getSize=function(w){return w.set(at,X)},this.setSize=function(w,G,ae=!0){if(Ue.isPresenting){ot("WebGLRenderer: Can't change size while VR device is presenting.");return}at=w,X=G,t.width=Math.floor(w*ie),t.height=Math.floor(G*ie),ae===!0&&(t.style.width=w+"px",t.style.height=G+"px"),E!==null&&E.setSize(t.width,t.height),this.setViewport(0,0,w,G)},this.getDrawingBufferSize=function(w){return w.set(at*ie,X*ie).floor()},this.setDrawingBufferSize=function(w,G,ae){at=w,X=G,ie=ae,t.width=Math.floor(w*ae),t.height=Math.floor(G*ae),this.setViewport(0,0,w,G)},this.setEffects=function(w){if(M===En){rt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let G=0;G<w.length;G++)if(w[G].isOutputPass===!0){ot("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(j)},this.getViewport=function(w){return w.copy(be)},this.setViewport=function(w,G,ae,te){w.isVector4?be.set(w.x,w.y,w.z,w.w):be.set(w,G,ae,te),_.viewport(j.copy(be).multiplyScalar(ie).round())},this.getScissor=function(w){return w.copy(et)},this.setScissor=function(w,G,ae,te){w.isVector4?et.set(w.x,w.y,w.z,w.w):et.set(w,G,ae,te),_.scissor(ee.copy(et).multiplyScalar(ie).round())},this.getScissorTest=function(){return Je},this.setScissorTest=function(w){_.setScissorTest(Je=w)},this.setOpaqueSort=function(w){Se=w},this.setTransparentSort=function(w){Ye=w},this.getClearColor=function(w){return w.copy(lt.getClearColor())},this.setClearColor=function(){lt.setClearColor(...arguments)},this.getClearAlpha=function(){return lt.getClearAlpha()},this.setClearAlpha=function(){lt.setClearAlpha(...arguments)},this.clear=function(w=!0,G=!0,ae=!0){let te=0;if(w){let ne=!1;if(V!==null){let Oe=V.texture.format;ne=f.has(Oe)}if(ne){let Oe=V.texture.type,He=m.has(Oe),ze=lt.getClearColor(),We=lt.getClearAlpha(),Ze=ze.r,ft=ze.g,Mt=ze.b;He?(y[0]=Ze,y[1]=ft,y[2]=Mt,y[3]=We,F.clearBufferuiv(F.COLOR,0,y)):(S[0]=Ze,S[1]=ft,S[2]=Mt,S[3]=We,F.clearBufferiv(F.COLOR,0,S))}else te|=F.COLOR_BUFFER_BIT}G&&(te|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ae&&(te|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),te!==0&&F.clear(te)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),N=w},this.dispose=function(){t.removeEventListener("webglcontextlost",ht,!1),t.removeEventListener("webglcontextrestored",At,!1),t.removeEventListener("webglcontextcreationerror",jt,!1),lt.dispose(),Ie.dispose(),Fe.dispose(),B.dispose(),Z.dispose(),le.dispose(),Me.dispose(),ce.dispose(),Te.dispose(),Ue.dispose(),Ue.removeEventListener("sessionstart",Ui),Ue.removeEventListener("sessionend",vs),Xn.stop()};function ht(w){w.preventDefault(),zs("WebGLRenderer: Context Lost."),R=!0}function At(){zs("WebGLRenderer: Context Restored."),R=!1;let w=W.autoReset,G=Qe.enabled,ae=Qe.autoUpdate,te=Qe.needsUpdate,ne=Qe.type;Pe(),W.autoReset=w,Qe.enabled=G,Qe.autoUpdate=ae,Qe.needsUpdate=te,Qe.type=ne}function jt(w){rt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function fn(w){let G=w.target;G.removeEventListener("dispose",fn),Gr(G)}function Gr(w){pc(w),B.remove(w)}function pc(w){let G=B.get(w).programs;G!==void 0&&(G.forEach(function(ae){Te.releaseProgram(ae)}),w.isShaderMaterial&&Te.releaseShaderCache(w))}this.renderBufferDirect=function(w,G,ae,te,ne,Oe){G===null&&(G=me);let He=ne.isMesh&&ne.matrixWorld.determinantAffine()<0,ze=Wr(w,G,ae,te,ne);_.setMaterial(te,He);let We=ae.index,Ze=1;if(te.wireframe===!0){if(We=$.getWireframeAttribute(ae),We===void 0)return;Ze=2}let ft=ae.drawRange,Mt=ae.attributes.position,I=ft.start*Ze,se=(ft.start+ft.count)*Ze;Oe!==null&&(I=Math.max(I,Oe.start*Ze),se=Math.min(se,(Oe.start+Oe.count)*Ze)),We!==null?(I=Math.max(I,0),se=Math.min(se,We.count)):Mt!=null&&(I=Math.max(I,0),se=Math.min(se,Mt.count));let de=se-I;if(de<0||de===1/0)return;Me.setup(ne,te,ze,ae,We);let _e,we=Re;if(We!==null&&(_e=re.get(We),we=he,we.setIndex(_e)),ne.isMesh)te.wireframe===!0?(_.setLineWidth(te.wireframeLinewidth*Be()),we.setMode(F.LINES)):we.setMode(F.TRIANGLES);else if(ne.isLine){let Ae=te.linewidth;Ae===void 0&&(Ae=1),_.setLineWidth(Ae*Be()),ne.isLineSegments?we.setMode(F.LINES):ne.isLineLoop?we.setMode(F.LINE_LOOP):we.setMode(F.LINE_STRIP)}else ne.isPoints?we.setMode(F.POINTS):ne.isSprite&&we.setMode(F.TRIANGLES);if(ne.isBatchedMesh)if(nt.get("WEBGL_multi_draw"))we.renderMultiDraw(ne._multiDrawStarts,ne._multiDrawCounts,ne._multiDrawCount);else{let Ae=ne._multiDrawStarts,ve=ne._multiDrawCounts,Ce=ne._multiDrawCount,je=We?re.get(We).bytesPerElement:1,it=B.get(te).currentProgram.getUniforms();for(let pt=0;pt<Ce;pt++)it.setValue(F,"_gl_DrawID",pt),we.render(Ae[pt]/je,ve[pt])}else if(ne.isInstancedMesh)we.renderInstances(I,de,ne.count);else if(ae.isInstancedBufferGeometry){let Ae=ae._maxInstanceCount!==void 0?ae._maxInstanceCount:1/0,ve=Math.min(ae.instanceCount,Ae);we.renderInstances(I,de,ve)}else we.render(I,de)};function gs(w,G,ae,te){N!==null&&w.isNodeMaterial&&N.setObject(te,w),pe===!0&&qe.setState(w,ae,!1),w.transparent===!0&&w.side===Ot&&w.forceSinglePass===!1?(w.side=Zt,w.needsUpdate=!0,aa(w,G,te),w.side=Zi,w.needsUpdate=!0,aa(w,G,te),w.side=Ot):aa(w,G,te)}this.compile=function(w,G,ae=null){ae===null&&(ae=w),N!==null&&N.renderStart(w,G,ae),b=Fe.get(ae),b.init(G),x.push(b),ae.traverseVisible(function(ne){ne.isLight&&ne.layers.test(G.layers)&&(b.pushLight(ne),ne.castShadow&&b.pushShadow(ne))}),w!==ae&&w.traverseVisible(function(ne){ne.isLight&&ne.layers.test(G.layers)&&(b.pushLight(ne),ne.castShadow&&b.pushShadow(ne))}),b.setupLights(),N!==null&&N.updateLights(b.state.lightsArray),ue=this.localClippingEnabled,pe=qe.init(this.clippingPlanes,ue),pe===!0&&qe.setGlobalState(this.clippingPlanes,G),N!==null&&Qe.render(b.state.shadowsArray,ae,G);let te=new Set;return w.traverse(function(ne){if(!(ne.isMesh||ne.isPoints||ne.isLine||ne.isSprite))return;let Oe=ne.material;if(Oe)if(Array.isArray(Oe))for(let He=0;He<Oe.length;He++){let ze=Oe[He];gs(ze,ae,G,ne),te.add(ze)}else gs(Oe,ae,G,ne),te.add(Oe)}),b=x.pop(),N!==null&&N.renderEnd(),te},this.compileAsync=function(w,G,ae=null){let te=this.compile(w,G,ae);return new Promise(ne=>{function Oe(){if(te.forEach(function(He){let We=B.get(He).currentProgram;(We===void 0||We.isReady())&&te.delete(He)}),te.size===0){ne(w);return}setTimeout(Oe,10)}nt.get("KHR_parallel_shader_compile")!==null?Oe():setTimeout(Oe,10)})};let xs=null;function mc(w){xs&&xs(w)}function Ui(){Xn.stop()}function vs(){Xn.start()}let Xn=new nf;Xn.setAnimationLoop(mc),typeof self<"u"&&Xn.setContext(self),this.setAnimationLoop=function(w){xs=w,Ue.setAnimationLoop(w),w===null?Xn.stop():Xn.start()},Ue.addEventListener("sessionstart",Ui),Ue.addEventListener("sessionend",vs),this.render=function(w,G){if(G!==void 0&&G.isCamera!==!0){rt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;N!==null&&N.renderStart(w,G);let ae=Ue.enabled===!0&&Ue.isPresenting===!0,te=E!==null&&(V===null||ae)&&E.begin(C,V);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),Ue.enabled===!0&&Ue.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(Ue.cameraAutoUpdate===!0&&Ue.updateCamera(G),G=Ue.getCamera()),w.isScene===!0&&w.onBeforeRender(C,w,G,V),b=Fe.get(w,x.length),b.init(G),b.state.textureUnits=J.getTextureUnits(),x.push(b),K.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),oe.setFromProjectionMatrix(K,Zn,G.reversedDepth),ue=this.localClippingEnabled,pe=qe.init(this.clippingPlanes,ue),A=Ie.get(w,T.length),A.init(),T.push(A),Ue.enabled===!0&&Ue.isPresenting===!0){let He=C.xr.getDepthSensingMesh();He!==null&&_s(He,G,-1/0,C.sortObjects)}_s(w,G,0,C.sortObjects),A.finish(),N!==null&&N.updateLights(b.state.lightsArray),C.sortObjects===!0&&A.sort(Se,Ye),Ee=Ue.enabled===!1||Ue.isPresenting===!1||Ue.hasDepthSensing()===!1,Ee&&lt.addToRenderList(A,w),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),pe===!0&&qe.beginShadows();let ne=b.state.shadowsArray;if(Qe.render(ne,w,G),pe===!0&&qe.endShadows(),(te&&E.hasRenderPass())===!1){let He=A.opaque,ze=A.transmissive;if(b.setupLights(),G.isArrayCamera){let We=G.cameras;if(ze.length>0)for(let Ze=0,ft=We.length;Ze<ft;Ze++){let Mt=We[Ze];ys(He,ze,w,Mt)}Ee&&lt.render(w);for(let Ze=0,ft=We.length;Ze<ft;Ze++){let Mt=We[Ze];_a(A,w,Mt,Mt.viewport)}}else ze.length>0&&ys(He,ze,w,G),Ee&&lt.render(w),_a(A,w,G)}V!==null&&U===0&&(J.updateMultisampleRenderTarget(V),J.updateRenderTargetMipmap(V)),te&&E.end(C),w.isScene===!0&&w.onAfterRender(C,w,G),Me.resetDefaultState(),z=-1,q=null,x.pop(),x.length>0?(b=x[x.length-1],J.setTextureUnits(b.state.textureUnits),pe===!0&&qe.setGlobalState(C.clippingPlanes,b.state.camera)):b=null,T.pop(),T.length>0?A=T[T.length-1]:A=null,N!==null&&N.renderEnd()};function _s(w,G,ae,te){if(w.visible===!1)return;if(w.layers.test(G.layers)){if(w.isGroup)ae=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(G);else if(w.isLightProbeGrid)b.pushLightProbeGrid(w);else if(w.isLight)b.pushLight(w),w.castShadow&&b.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||w.intersectsFrustum(oe)){te&&ye.setFromMatrixPosition(w.matrixWorld).applyMatrix4(K);let He=le.update(w),ze=w.material;ze.visible&&A.push(w,He,ze,ae,ye.z,null,G)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||w.intersectsFrustum(oe))){let He=le.update(w),ze=w.material;if(te&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),ye.copy(w.boundingSphere.center)):(He.boundingSphere===null&&He.computeBoundingSphere(),ye.copy(He.boundingSphere.center)),ye.applyMatrix4(w.matrixWorld).applyMatrix4(K)),Array.isArray(ze)){let We=He.groups;for(let Ze=0,ft=We.length;Ze<ft;Ze++){let Mt=We[Ze],I=ze[Mt.materialIndex];I&&I.visible&&A.push(w,He,I,ae,ye.z,Mt,G)}}else ze.visible&&A.push(w,He,ze,ae,ye.z,null,G)}}let Oe=w.children;for(let He=0,ze=Oe.length;He<ze;He++)_s(Oe[He],G,ae,te)}function _a(w,G,ae,te){let{opaque:ne,transmissive:Oe,transparent:He}=w;b.setupLightsView(ae),pe===!0&&qe.setGlobalState(C.clippingPlanes,ae),te&&_.viewport(j.copy(te)),ne.length>0&&ya(ne,G,ae),Oe.length>0&&ya(Oe,G,ae),He.length>0&&ya(He,G,ae),_.buffers.depth.setTest(!0),_.buffers.depth.setMask(!0),_.buffers.color.setMask(!0),_.setPolygonOffset(!1)}function ys(w,G,ae,te){if((ae.isScene===!0?ae.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[te.id]===void 0){let I=nt.has("EXT_color_buffer_half_float")||nt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[te.id]=new qt(1,1,{generateMipmaps:!0,type:I?nn:En,minFilter:$i,samples:Math.max(4,D.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:St.workingColorSpace})}let Oe=b.state.transmissionRenderTarget[te.id],He=te.viewport||j;Oe.setSize(He.z*C.transmissionResolutionScale,He.w*C.transmissionResolutionScale);let ze=C.getRenderTarget(),We=C.getActiveCubeFace(),Ze=C.getActiveMipmapLevel();C.setRenderTarget(Oe),C.getClearColor(Ne),Xe=C.getClearAlpha(),Xe<1&&C.setClearColor(16777215,.5),C.clear(),Ee&&lt.render(ae);let ft=C.toneMapping;C.toneMapping=ti;let Mt=te.viewport;if(te.viewport!==void 0&&(te.viewport=void 0),b.setupLightsView(te),pe===!0&&qe.setGlobalState(C.clippingPlanes,te),ya(w,ae,te),J.updateMultisampleRenderTarget(Oe),J.updateRenderTargetMipmap(Oe),nt.has("WEBGL_multisampled_render_to_texture")===!1){let I=!1;for(let se=0,de=G.length;se<de;se++){let _e=G[se],{object:we,geometry:Ae,material:ve,group:Ce}=_e;if(ve.side===Ot&&we.layers.test(te.layers)){let je=ve.side;ve.side=Zt,ve.needsUpdate=!0,Vr(we,ae,te,Ae,ve,Ce),ve.side=je,ve.needsUpdate=!0,I=!0}}I===!0&&(J.updateMultisampleRenderTarget(Oe),J.updateRenderTargetMipmap(Oe))}C.setRenderTarget(ze,We,Ze),C.setClearColor(Ne,Xe),Mt!==void 0&&(te.viewport=Mt),C.toneMapping=ft}function ya(w,G,ae){let te=G.isScene===!0?G.overrideMaterial:null;for(let ne=0,Oe=w.length;ne<Oe;ne++){let He=w[ne],{object:ze,geometry:We,group:Ze}=He,ft=He.material;ft.allowOverride===!0&&te!==null&&(ft=te),ze.layers.test(ae.layers)&&Vr(ze,G,ae,We,ft,Ze)}}function Vr(w,G,ae,te,ne,Oe){N!==null&&ne.isNodeMaterial&&N.setObject(w,ne),w.onBeforeRender(C,G,ae,te,ne,Oe),w.modelViewMatrix.multiplyMatrices(ae.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),ne.onBeforeRender(C,G,ae,te,w,Oe),ne.transparent===!0&&ne.side===Ot&&ne.forceSinglePass===!1?(ne.side=Zt,ne.needsUpdate=!0,C.renderBufferDirect(ae,G,te,ne,w,Oe),ne.side=Zi,ne.needsUpdate=!0,C.renderBufferDirect(ae,G,te,ne,w,Oe),ne.side=Ot):C.renderBufferDirect(ae,G,te,ne,w,Oe),w.onAfterRender(C,G,ae,te,ne,Oe)}function aa(w,G,ae){G.isScene!==!0&&(G=me);let te=B.get(w),ne=b.state.lights,Oe=b.state.shadowsArray,He=ne.state.version,ze=Te.getParameters(w,ne.state,Oe,G,ae,b.state.lightProbeGridArray),We=Te.getProgramCacheKey(ze),Ze=te.programs;te.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?G.environment:null,te.fog=G.fog;let ft=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;te.envMap=Z.get(w.envMap||te.environment,ft),te.envMapRotation=te.environment!==null&&w.envMap===null?G.environmentRotation:w.envMapRotation,Ze===void 0&&(w.addEventListener("dispose",fn),Ze=new Map,te.programs=Ze);let Mt=Ze.get(We);if(Mt!==void 0){if(te.currentProgram===Mt&&te.lightsStateVersion===He)return Hr(w,ze),Mt}else ze.uniforms=Te.getUniforms(w),N!==null&&w.isNodeMaterial&&N.build(w,ae,ze),w.onBeforeCompile(ze,C),Mt=Te.acquireProgram(ze,We),Ze.set(We,Mt),te.uniforms=ze.uniforms;let I=te.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(I.clippingPlanes=qe.uniform),Hr(w,ze),te.needsLights=xc(w),te.lightsStateVersion=He,te.needsLights&&(I.ambientLightColor.value=ne.state.ambient,I.lightProbe.value=ne.state.probe,I.sunLights.value=ne.state.sun,I.sunLightShadows.value=ne.state.sunShadow,I.directionalLights.value=ne.state.directional,I.directionalLightShadows.value=ne.state.directionalShadow,I.spotLights.value=ne.state.spot,I.spotLightShadows.value=ne.state.spotShadow,I.rectAreaLights.value=ne.state.rectArea,I.ltc_1.value=ne.state.rectAreaLTC1,I.ltc_2.value=ne.state.rectAreaLTC2,I.pointLights.value=ne.state.point,I.pointLightShadows.value=ne.state.pointShadow,I.hemisphereLights.value=ne.state.hemi,I.sunShadowMatrix.value=ne.state.sunShadowMatrix,I.sunShadowCascade.value=ne.state.sunShadowCascade,I.directionalShadowMatrix.value=ne.state.directionalShadowMatrix,I.spotLightMatrix.value=ne.state.spotLightMatrix,I.spotLightMap.value=ne.state.spotLightMap,I.pointShadowMatrix.value=ne.state.pointShadowMatrix),te.lightProbeGrid=b.state.lightProbeGridArray.length>0,te.currentProgram=Mt,te.uniformsList=null,Mt}function Ms(w){if(w.uniformsList===null){let G=w.currentProgram.getUniforms();w.uniformsList=hs.seqWithValue(G.seq,w.uniforms)}return w.uniformsList}function Hr(w,G){let ae=B.get(w);ae.outputColorSpace=G.outputColorSpace,ae.batching=G.batching,ae.batchingColor=G.batchingColor,ae.instancing=G.instancing,ae.instancingColor=G.instancingColor,ae.instancingMorph=G.instancingMorph,ae.skinning=G.skinning,ae.morphTargets=G.morphTargets,ae.morphNormals=G.morphNormals,ae.morphColors=G.morphColors,ae.morphTargetsCount=G.morphTargetsCount,ae.numClippingPlanes=G.numClippingPlanes,ae.numIntersection=G.numClipIntersection,ae.vertexAlphas=G.vertexAlphas,ae.vertexTangents=G.vertexTangents,ae.toneMapping=G.toneMapping}function gc(w,G){if(w.length===0)return null;if(w.length===1)return w[0].texture!==null?w[0]:null;v.setFromMatrixPosition(G.matrixWorld);for(let ae=0,te=w.length;ae<te;ae++){let ne=w[ae];if(ne.texture!==null&&ne.boundingBox.containsPoint(v))return ne}return null}function Wr(w,G,ae,te,ne){G.isScene!==!0&&(G=me),J.resetTextureUnits();let Oe=G.fog,He=te.isMeshStandardMaterial||te.isMeshLambertMaterial||te.isMeshPhongMaterial?G.environment:null,ze=V===null?C.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:St.workingColorSpace,We=te.isMeshStandardMaterial||te.isMeshLambertMaterial&&!te.envMap||te.isMeshPhongMaterial&&!te.envMap,Ze=Z.get(te.envMap||He,We),ft=te.vertexColors===!0&&!!ae.attributes.color&&ae.attributes.color.itemSize===4,Mt=!!ae.attributes.tangent&&(!!te.normalMap||te.anisotropy>0),I=!!ae.morphAttributes.position,se=!!ae.morphAttributes.normal,de=!!ae.morphAttributes.color,_e=ti;te.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(_e=C.toneMapping);let we=ae.morphAttributes.position||ae.morphAttributes.normal||ae.morphAttributes.color,Ae=we!==void 0?we.length:0,ve=B.get(te),Ce=b.state.lights;if(pe===!0&&(ue===!0||w!==q)){let bt=w===q&&te.id===z;qe.setState(te,w,bt)}let je=!1;te.version===ve.__version?(ve.needsLights&&ve.lightsStateVersion!==Ce.state.version||ve.outputColorSpace!==ze||ne.isBatchedMesh&&ve.batching===!1||!ne.isBatchedMesh&&ve.batching===!0||ne.isBatchedMesh&&ve.batchingColor===!0&&ne._colorsTexture===null||ne.isBatchedMesh&&ve.batchingColor===!1&&ne._colorsTexture!==null||ne.isInstancedMesh&&ve.instancing===!1||!ne.isInstancedMesh&&ve.instancing===!0||ne.isSkinnedMesh&&ve.skinning===!1||!ne.isSkinnedMesh&&ve.skinning===!0||ne.isInstancedMesh&&ve.instancingColor===!0&&ne.instanceColor===null||ne.isInstancedMesh&&ve.instancingColor===!1&&ne.instanceColor!==null||ne.isInstancedMesh&&ve.instancingMorph===!0&&ne.morphTexture===null||ne.isInstancedMesh&&ve.instancingMorph===!1&&ne.morphTexture!==null||ve.envMap!==Ze||te.fog===!0&&ve.fog!==Oe||ve.numClippingPlanes!==void 0&&(ve.numClippingPlanes!==qe.numPlanes||ve.numIntersection!==qe.numIntersection)||ve.vertexAlphas!==ft||ve.vertexTangents!==Mt||ve.morphTargets!==I||ve.morphNormals!==se||ve.morphColors!==de||ve.toneMapping!==_e||ve.morphTargetsCount!==Ae||!!ve.lightProbeGrid!=b.state.lightProbeGridArray.length>0)&&(je=!0):(je=!0,ve.__version=te.version);let it=ve.currentProgram;je===!0&&(it=aa(te,G,ne),N&&te.isNodeMaterial&&N.onUpdateProgram(te,it,ve));let pt=!1,Tt=!1,Qt=!1,st=it.getUniforms(),Ct=ve.uniforms;if(_.useProgram(it.program)&&(pt=!0,Tt=!0,Qt=!0),te.id!==z&&(z=te.id,Tt=!0),ve.needsLights){let bt=gc(b.state.lightProbeGridArray,ne);ve.lightProbeGrid!==bt&&(ve.lightProbeGrid=bt,Tt=!0)}if(pt||q!==w){_.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),st.setValue(F,"projectionMatrix",w.projectionMatrix),st.setValue(F,"viewMatrix",w.matrixWorldInverse);let It=st.map.cameraPosition;It!==void 0&&It.setValue(F,Q.setFromMatrixPosition(w.matrixWorld)),D.logarithmicDepthBuffer&&st.setValue(F,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(te.isMeshPhongMaterial||te.isMeshToonMaterial||te.isMeshLambertMaterial||te.isMeshBasicMaterial||te.isMeshStandardMaterial||te.isShaderMaterial)&&st.setValue(F,"isOrthographic",w.isOrthographicCamera===!0),q!==w&&(q=w,Tt=!0,Qt=!0)}if(ve.needsLights&&(Ce.state.sunShadowMap.length>0&&st.setValue(F,"sunShadowMap",Ce.state.sunShadowMap,J),Ce.state.directionalShadowMap.length>0&&st.setValue(F,"directionalShadowMap",Ce.state.directionalShadowMap,J),Ce.state.spotShadowMap.length>0&&st.setValue(F,"spotShadowMap",Ce.state.spotShadowMap,J),Ce.state.pointShadowMap.length>0&&st.setValue(F,"pointShadowMap",Ce.state.pointShadowMap,J)),ne.isSkinnedMesh){st.setOptional(F,ne,"bindMatrix"),st.setOptional(F,ne,"bindMatrixInverse");let bt=ne.skeleton;bt&&(bt.boneTexture===null&&bt.computeBoneTexture(),st.setValue(F,"boneTexture",bt.boneTexture,J))}ne.isBatchedMesh&&(st.setOptional(F,ne,"batchingTexture"),st.setValue(F,"batchingTexture",ne._matricesTexture,J),st.setOptional(F,ne,"batchingIdTexture"),st.setValue(F,"batchingIdTexture",ne._indirectTexture,J),st.setOptional(F,ne,"batchingColorTexture"),ne._colorsTexture!==null&&st.setValue(F,"batchingColorTexture",ne._colorsTexture,J));let on=ae.morphAttributes;if((on.position!==void 0||on.normal!==void 0||on.color!==void 0)&&H.update(ne,ae,it),(Tt||ve.receiveShadow!==ne.receiveShadow)&&(ve.receiveShadow=ne.receiveShadow,st.setValue(F,"receiveShadow",ne.receiveShadow)),(te.isMeshStandardMaterial||te.isMeshLambertMaterial||te.isMeshPhongMaterial)&&te.envMap===null&&G.environment!==null&&(Ct.envMapIntensity.value=G.environmentIntensity),Ct.dfgLUT!==void 0&&(Ct.dfgLUT.value=kv()),Tt){if(st.setValue(F,"toneMappingExposure",C.toneMappingExposure),ve.needsLights&&bs(Ct,Qt),Oe&&te.fog===!0&&Ge.refreshFogUniforms(Ct,Oe),Ge.refreshMaterialUniforms(Ct,te,ie,X,b.state.transmissionRenderTarget[w.id]),ve.needsLights&&ve.lightProbeGrid){let bt=ve.lightProbeGrid;Ct.probesSH.value=bt.texture,Ct.probesMin.value.copy(bt.boundingBox.min),Ct.probesMax.value.copy(bt.boundingBox.max),Ct.probesResolution.value.copy(bt.resolution)}hs.upload(F,Ms(ve),Ct,J)}if(te.isShaderMaterial&&te.uniformsNeedUpdate===!0&&(hs.upload(F,Ms(ve),Ct,J),te.uniformsNeedUpdate=!1),te.isSpriteMaterial&&st.setValue(F,"center",ne.center),st.setValue(F,"modelViewMatrix",ne.modelViewMatrix),st.setValue(F,"normalMatrix",ne.normalMatrix),st.setValue(F,"modelMatrix",ne.matrixWorld),te.uniformsGroups!==void 0){let bt=te.uniformsGroups;for(let It=0,An=bt.length;It<An;It++){let Oi=bt[It];ce.update(Oi,it),ce.bind(Oi,it)}}return it}function bs(w,G){w.ambientLightColor.needsUpdate=G,w.lightProbe.needsUpdate=G,w.sunLights.needsUpdate=G,w.sunLightShadows.needsUpdate=G,w.directionalLights.needsUpdate=G,w.directionalLightShadows.needsUpdate=G,w.pointLights.needsUpdate=G,w.pointLightShadows.needsUpdate=G,w.spotLights.needsUpdate=G,w.spotLightShadows.needsUpdate=G,w.rectAreaLights.needsUpdate=G,w.hemisphereLights.needsUpdate=G}function xc(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return V},this.setRenderTargetTextures=function(w,G,ae){let te=B.get(w);te.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,te.__autoAllocateDepthBuffer===!1&&(te.__useRenderToTexture=!1),B.get(w.texture).__webglTexture=G,B.get(w.depthTexture).__webglTexture=te.__autoAllocateDepthBuffer?void 0:ae,te.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,G){let ae=B.get(w);ae.__webglFramebuffer=G,ae.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(w,G=0,ae=0){V=w,Y=G,U=ae;let te=null,ne=!1,Oe=!1;if(w){let ze=B.get(w);if(ze.__useDefaultFramebuffer!==void 0){_.bindFramebuffer(F.FRAMEBUFFER,ze.__webglFramebuffer),j.copy(w.viewport),ee.copy(w.scissor),fe=w.scissorTest,_.viewport(j),_.scissor(ee),_.setScissorTest(fe),z=-1;return}else if(ze.__webglFramebuffer===void 0)J.setupRenderTarget(w);else if(ze.__hasExternalTextures)J.rebindTextures(w,B.get(w.texture).__webglTexture,B.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let ft=w.depthTexture;if(ze.__boundDepthTexture!==ft){if(ft!==null&&B.has(ft)&&(w.width!==ft.image.width||w.height!==ft.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");J.setupDepthRenderbuffer(w)}}let We=w.texture;(We.isData3DTexture||We.isDataArrayTexture||We.isCompressedArrayTexture)&&(Oe=!0);let Ze=B.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ze[G])?te=Ze[G][ae]:te=Ze[G],ne=!0):w.samples>0&&J.useMultisampledRTT(w)===!1?te=B.get(w).__webglMultisampledFramebuffer:Array.isArray(Ze)?te=Ze[ae]:te=Ze,j.copy(w.viewport),ee.copy(w.scissor),fe=w.scissorTest}else j.copy(be).multiplyScalar(ie).floor(),ee.copy(et).multiplyScalar(ie).floor(),fe=Je;if(ae!==0&&(te=L),_.bindFramebuffer(F.FRAMEBUFFER,te)&&_.drawBuffers(w,te),_.viewport(j),_.scissor(ee),_.setScissorTest(fe),ne){let ze=B.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+G,ze.__webglTexture,ae)}else if(Oe){let ze=G;for(let We=0;We<w.textures.length;We++){let Ze=B.get(w.textures[We]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+We,Ze.__webglTexture,ae,ze)}}else if(w!==null&&ae!==0){let ze=B.get(w.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ze.__webglTexture,ae)}z=-1};function Ma(w){let G=B.get(w);return(G.__readFormat!==w.format||G.__readType!==w.type)&&(G.__readFormat=w.format,G.__readType=w.type,G.__formatReadable=D.textureFormatReadable(w.format),G.__typeReadable=D.textureTypeReadable(w.type)),G}this.readRenderTargetPixels=function(w,G,ae,te,ne,Oe,He,ze=0){if(!(w&&w.isWebGLRenderTarget)){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let We=B.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&He!==void 0&&(We=We[He]),We){_.bindFramebuffer(F.FRAMEBUFFER,We);try{let Ze=w.textures[ze],ft=Ze.format,Mt=Ze.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ze);let I=Ma(Ze);if(I.__formatReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(I.__typeReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=w.width-te&&ae>=0&&ae<=w.height-ne&&F.readPixels(G,ae,te,ne,De.convert(ft),De.convert(Mt),Oe)}finally{let Ze=V!==null?B.get(V).__webglFramebuffer:null;_.bindFramebuffer(F.FRAMEBUFFER,Ze)}}},this.readRenderTargetPixelsAsync=async function(w,G,ae,te,ne,Oe,He,ze=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let We=B.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&He!==void 0&&(We=We[He]),We)if(G>=0&&G<=w.width-te&&ae>=0&&ae<=w.height-ne){_.bindFramebuffer(F.FRAMEBUFFER,We);let Ze=w.textures[ze],ft=Ze.format,Mt=Ze.type;w.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ze);let I=Ma(Ze);if(I.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(I.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let se=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,se),F.bufferData(F.PIXEL_PACK_BUFFER,Oe.byteLength,F.STREAM_READ),F.readPixels(G,ae,te,ne,De.convert(ft),De.convert(Mt),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let de=V!==null?B.get(V).__webglFramebuffer:null;_.bindFramebuffer(F.FRAMEBUFFER,de);let _e=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await wd(F,_e,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,se),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,Oe),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(se),F.deleteSync(_e),Oe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,G=null,ae=0){let te=Math.pow(2,-ae),ne=Math.floor(w.image.width*te),Oe=Math.floor(w.image.height*te),He=G!==null?G.x:0,ze=G!==null?G.y:0;J.setTexture2D(w,0),F.copyTexSubImage2D(F.TEXTURE_2D,ae,0,0,He,ze,ne,Oe),_.unbindTexture()},this.copyTextureToTexture=function(w,G,ae=null,te=null,ne=0,Oe=0){let He,ze,We,Ze,ft,Mt,I,se,de,_e=w.isCompressedTexture?w.mipmaps[Oe]:w.image;if(ae!==null)He=ae.max.x-ae.min.x,ze=ae.max.y-ae.min.y,We=ae.isBox3?ae.max.z-ae.min.z:1,Ze=ae.min.x,ft=ae.min.y,Mt=ae.isBox3?ae.min.z:0;else{let Ct=Math.pow(2,-ne);He=Math.floor(_e.width*Ct),ze=Math.floor(_e.height*Ct),w.isDataArrayTexture?We=_e.depth:w.isData3DTexture?We=Math.floor(_e.depth*Ct):We=1,Ze=0,ft=0,Mt=0}te!==null?(I=te.x,se=te.y,de=te.z):(I=0,se=0,de=0);let we=De.convert(G.format),Ae=De.convert(G.type),ve;G.isData3DTexture?(J.setTexture3D(G,0),ve=F.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(J.setTexture2DArray(G,0),ve=F.TEXTURE_2D_ARRAY):(J.setTexture2D(G,0),ve=F.TEXTURE_2D),_.activeTexture(F.TEXTURE0),_.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,G.flipY),_.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),_.pixelStorei(F.UNPACK_ALIGNMENT,G.unpackAlignment);let Ce=_.getParameter(F.UNPACK_ROW_LENGTH),je=_.getParameter(F.UNPACK_IMAGE_HEIGHT),it=_.getParameter(F.UNPACK_SKIP_PIXELS),pt=_.getParameter(F.UNPACK_SKIP_ROWS),Tt=_.getParameter(F.UNPACK_SKIP_IMAGES);_.pixelStorei(F.UNPACK_ROW_LENGTH,_e.width),_.pixelStorei(F.UNPACK_IMAGE_HEIGHT,_e.height),_.pixelStorei(F.UNPACK_SKIP_PIXELS,Ze),_.pixelStorei(F.UNPACK_SKIP_ROWS,ft),_.pixelStorei(F.UNPACK_SKIP_IMAGES,Mt);let Qt=w.isDataArrayTexture||w.isData3DTexture,st=G.isDataArrayTexture||G.isData3DTexture;if(w.isDepthTexture){let Ct=B.get(w),on=B.get(G),bt=B.get(Ct.__renderTarget),It=B.get(on.__renderTarget);_.bindFramebuffer(F.READ_FRAMEBUFFER,bt.__webglFramebuffer),_.bindFramebuffer(F.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let An=0;An<We;An++)Qt&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,B.get(w).__webglTexture,ne,Mt+An),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,B.get(G).__webglTexture,Oe,de+An)),F.blitFramebuffer(Ze,ft,He,ze,I,se,He,ze,F.DEPTH_BUFFER_BIT,F.NEAREST);_.bindFramebuffer(F.READ_FRAMEBUFFER,null),_.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(ne!==0||w.isRenderTargetTexture||B.has(w)){let Ct=B.get(w),on=B.get(G);_.bindFramebuffer(F.READ_FRAMEBUFFER,P),_.bindFramebuffer(F.DRAW_FRAMEBUFFER,k);for(let bt=0;bt<We;bt++)Qt?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ct.__webglTexture,ne,Mt+bt):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Ct.__webglTexture,ne),st?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,on.__webglTexture,Oe,de+bt):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,on.__webglTexture,Oe),ne!==0?F.blitFramebuffer(Ze,ft,He,ze,I,se,He,ze,F.COLOR_BUFFER_BIT,F.NEAREST):st?F.copyTexSubImage3D(ve,Oe,I,se,de+bt,Ze,ft,He,ze):F.copyTexSubImage2D(ve,Oe,I,se,Ze,ft,He,ze);_.bindFramebuffer(F.READ_FRAMEBUFFER,null),_.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else st?w.isDataTexture||w.isData3DTexture?F.texSubImage3D(ve,Oe,I,se,de,He,ze,We,we,Ae,_e.data):G.isCompressedArrayTexture?F.compressedTexSubImage3D(ve,Oe,I,se,de,He,ze,We,we,_e.data):F.texSubImage3D(ve,Oe,I,se,de,He,ze,We,we,Ae,_e):w.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,Oe,I,se,He,ze,we,Ae,_e.data):w.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,Oe,I,se,_e.width,_e.height,we,_e.data):F.texSubImage2D(F.TEXTURE_2D,Oe,I,se,He,ze,we,Ae,_e);_.pixelStorei(F.UNPACK_ROW_LENGTH,Ce),_.pixelStorei(F.UNPACK_IMAGE_HEIGHT,je),_.pixelStorei(F.UNPACK_SKIP_PIXELS,it),_.pixelStorei(F.UNPACK_SKIP_ROWS,pt),_.pixelStorei(F.UNPACK_SKIP_IMAGES,Tt),Oe===0&&G.generateMipmaps&&F.generateMipmap(ve),_.unbindTexture()},this.initRenderTarget=function(w){B.get(w).__webglFramebuffer===void 0&&J.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?J.setTextureCube(w,0):w.isData3DTexture?J.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?J.setTexture2DArray(w,0):J.setTexture2D(w,0),_.unbindTexture()},this.resetState=function(){Y=0,U=0,V=null,_.reset(),Me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Zn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=St._getDrawingBufferColorSpace(e),t.unpackColorSpace=St._getUnpackColorSpace()}};var fs={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Ln=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Gv=new Ji(-1,1,1,-1,0,1),qh=class extends Et{constructor(){super(),this.setAttribute("position",new $e([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new $e([0,2,0,0,2,0],2))}},Vv=new qh,ta=class{constructor(e){this._mesh=new yt(Vv,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Gv)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Jl=class extends Ln{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof kt?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Ri.clone(e.uniforms),this.material=new kt({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ta(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Lr=class extends Ln{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let a=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let r,o;this.inverse?(r=0,o=1):(r=1,o=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),s.buffers.stencil.setFunc(a.ALWAYS,r,4294967295),s.buffers.stencil.setClear(o),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(a.EQUAL,1,4294967295),s.buffers.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),s.buffers.stencil.setLocked(!0)}},Zl=class extends Ln{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Kl=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new xe);this._width=i.width,this._height=i.height,t=new qt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:nn}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Jl(fs),this.copyPass.material.blending=Gn,this.timer=new pr}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let a=0,s=this.passes.length;a<s;a++){let r=this.passes[a];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(a),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),r.needsSwap){if(i){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Lr!==void 0&&(r instanceof Lr?i=!0:r instanceof Zl&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new xe);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,a=this._height*this._pixelRatio;this.renderTarget1.setSize(i,a),this.renderTarget2.setSize(i,a);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,a)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var $l=class extends Ln{constructor(e,t,i=null,a=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=a,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Le}render(e,t,i){let a=e.autoClear;e.autoClear=!1;let s,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=a}};var hf={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Le(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var ps=class n extends Ln{constructor(e,t=1,i,a){super(),this.strength=t,this.radius=i,this.threshold=a,this.resolution=e!==void 0?new xe(e.x,e.y):new xe(256,256),this.clearColor=new Le(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new qt(s,r,{type:nn,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let d=new qt(s,r,{type:nn,depthBuffer:!1});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);let h=new qt(s,r,{type:nn,depthBuffer:!1});h.texture.name="UnrealBloomPass.v"+u,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),s=Math.round(s/2),r=Math.round(r/2)}let o=hf;this.highPassUniforms=Ri.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new kt({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new xe(1/s,1/r),s=Math.round(s/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new O(1,1,1),new O(1,1,1),new O(1,1,1),new O(1,1,1),new O(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ri.clone(fs.uniforms),this.blendMaterial=new kt({uniforms:this.copyUniforms,vertexShader:fs.vertexShader,fragmentShader:fs.fragmentShader,premultipliedAlpha:!0,blending:Kt,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Le,this._oldClearAlpha=1,this._basic=new Lt,this._fsQuad=new ta(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),a=Math.round(t/2);this.renderTargetBright.setSize(i,a);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,a),this.renderTargetsVertical[s].setSize(i,a),this.separableBlurMaterials[s].uniforms.invSize.value=new xe(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2)}render(e,t,i,a,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=n.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=n.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){let t=[],i=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(i*i))/i);let a=[],s=[];for(let r=1;r<e;r+=2){let o=t[r],l=r+1<e?t[r+1]:0,c=o+l;a.push((r*o+(r+1)*l)/c),s.push(c)}return new kt({defines:{KERNEL_PAIRS:a.length},uniforms:{colorTexture:{value:null},invSize:{value:new xe(.5,.5)},direction:{value:new xe(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:a},gaussianWeights:{value:s}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new kt({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};ps.BlurDirectionX=new xe(1,0);ps.BlurDirectionY=new xe(0,1);var Fr={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var Ql=class extends Ln{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ri.clone(Fr.uniforms),this.material=new ts({name:Fr.name,uniforms:this.uniforms,vertexShader:Fr.vertexShader,fragmentShader:Fr.fragmentShader}),this._fsQuad=new ta(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},St.getTransfer(this._outputColorSpace)===Pt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===gr?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===xr?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===vr?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===pa?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===yr?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Mr?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===_r&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var mt=Math.PI*2,Xt=(n,e=0,t=1)=>Math.max(e,Math.min(t,n)),Ft=(n,e,t)=>n+(e-n)*t,rn=n=>(n=Xt(n),n*n*(3-2*n)),Jh=n=>1-Math.pow(1-Xt(n),3);var wt=(n,e,t,i)=>e+(n-e)*Math.exp(-t*i),Nn=n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296);function Gt(n,e,t,{color:i=!0,repite:a=null,aniso:s=4}={}){let r=document.createElement("canvas");r.width=n,r.height=e,t(r.getContext("2d"),n,e);let o=new Ys(r);return i&&(o.colorSpace=gn),a&&(o.wrapS=o.wrapT=Va,o.repeat.set(a[0],a[1])),o.anisotropy=s,o}var Nr=n=>{let e=null,t=()=>(e||(e=n(),e.compartida=!0),e);return t.suelta=()=>{e&&e.dispose(),e=null},ff.push(t),t},ff=[],Pi=Nr(()=>Gt(128,128,(n,e)=>{let t=n.createRadialGradient(e/2,e/2,0,e/2,e/2,e/2);t.addColorStop(0,"#ffffffff"),t.addColorStop(.18,"#ffffffb0"),t.addColorStop(.45,"#ffffff30"),t.addColorStop(1,"#ffffff00"),n.fillStyle=t,n.fillRect(0,0,e,e)})),Hv=Nr(()=>Gt(64,64,(n,e)=>{let t=n.createRadialGradient(e/2,e/2,0,e/2,e/2,e/2);t.addColorStop(0,"#ffffff70"),t.addColorStop(.78,"#ffffff90"),t.addColorStop(.9,"#ffffffc0"),t.addColorStop(1,"#ffffff00"),n.fillStyle=t,n.fillRect(0,0,e,e)})),Ur=Nr(()=>Gt(256,256,(n,e)=>{let t=Nn(41);for(let i=0;i<46;i++){let a=t()*mt,s=Math.pow(t(),.7)*74,r=e/2+Math.cos(a)*s*1.15,o=e/2+Math.sin(a)*s*.62,l=22+t()*34,c=n.createRadialGradient(r,o,0,r,o,l);c.addColorStop(0,"#ffffff3c"),c.addColorStop(1,"#ffffff00"),n.fillStyle=c,n.beginPath(),n.arc(r,o,l,0,mt),n.fill()}})),Zh=Nr(()=>Gt(512,512,(n,e,t)=>{n.fillStyle="#e4e4e4",n.fillRect(0,0,e,t);let i=Nn(7);for(let a=0;a<26e3;a++){let s=190+(i()*65|0);n.strokeStyle=`rgba(${s},${s},${s},.35)`;let r=i()*e,o=i()*t,l=i()*mt;n.beginPath(),n.moveTo(r,o),n.lineTo(r+Math.cos(l)*5,o+Math.sin(l)*5),n.stroke()}},{repite:[3,3]})),tc=Nr(()=>Gt(1024,256,(n,e,t)=>{let i=n.createLinearGradient(0,0,0,t);i.addColorStop(0,"#7a3d1c"),i.addColorStop(.5,"#5d2a12"),i.addColorStop(1,"#6e3417"),n.fillStyle=i,n.fillRect(0,0,e,t);let a=Nn(19);for(let s=0;s<150;s++){let r=a()*t,o=1+a()*5,l=1+(a()*3|0),c=a()*mt,u=a()>.4;n.strokeStyle=u?`rgba(32,10,3,${.08+a()*.24})`:`rgba(214,130,70,${.05+a()*.14})`,n.lineWidth=.6+a()*2.2,n.beginPath();for(let d=0;d<=e;d+=16){let h=r+Math.sin(d/e*mt*l+c)*o;d?n.lineTo(d,h):n.moveTo(d,h)}n.stroke()}},{repite:[1,1]})),Ve={laton:(n={})=>new Dt(Object.assign({color:14723150,metalness:1,roughness:.24,envMapIntensity:1.25},n)),oro:(n={})=>new Dt(Object.assign({color:16761418,metalness:1,roughness:.2,envMapIntensity:1.4},n)),madera:(n={})=>new Ut(Object.assign({map:tc(),color:16777215,roughness:.42,metalness:0,clearcoat:.9,clearcoatRoughness:.18,envMapIntensity:.8},n)),fieltro:(n,e={})=>new Dt(Object.assign({color:n,map:Zh(),roughness:.96,metalness:0,envMapIntensity:.25},e)),laca:(n,e={})=>new Ut(Object.assign({color:n,roughness:.32,metalness:0,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.9},e)),mate:(n,e={})=>new Dt(Object.assign({color:n,roughness:.85,metalness:0,envMapIntensity:.4},e)),luz:(n,e={})=>new Lt(Object.assign({color:n},e))},$t=(n,e=2)=>new Le(n).multiplyScalar(e);function Wn(n,e,t=1,i={}){let a=new bn(new xn(Object.assign({map:Pi(),color:n,transparent:!0,opacity:t,blending:Kt,depthWrite:!1},i)));return a.scale.setScalar(e),a}var ge=(n,e,t=0,i=0,a=0,s=null,r=!0)=>{let o=new yt(n,e);return o.position.set(t,i,a),o.castShadow=r,o.receiveShadow=!0,s&&s.add(o),o},wn=(n,e=96)=>new lr(n.map(([t,i])=>new xe(t,i)),e);function Kh(n,e,t,i,a=148){let s=[],r=[],o=[];for(let c=0;c<=a;c++){let u=c/a*mt-Math.PI/2,d=Math.cos(u),h=Math.sin(u);if(s.push(d*n,e,h*n,d*t,i,h*t),r.push(c/a,1,c/a,0),c<a){let p=c*2;o.push(p,p+1,p+2,p+1,p+3,p+2)}}let l=new Et;return l.setAttribute("position",new $e(s,3)),l.setAttribute("uv",new $e(r,2)),l.setIndex(o),l.computeVertexNormals(),l}function pf(n){n.traverse(e=>{e.geometry&&e.geometry.type!=="SpriteGeometry"&&!e.isSprite&&e.geometry.dispose();for(let t of[].concat(e.material||[])){for(let i of["map","emissiveMap","bumpMap","alphaMap"])t[i]&&!t[i].compartida&&t[i].dispose();t.dispose()}e.isInstancedMesh&&e.dispose(),e.shadow&&e.shadow.map&&(e.shadow.map.dispose(),e.shadow.map=null)})}var uf=new xt,Wv=new kn,df=new Kn,mf=new O,Xv=new O,Fn=class extends vn{constructor(e,t,i=80,{g:a=-14,piso:s=null}={}){super(e,t,i),this.instanceMatrix.setUsage(_h),this.frustumCulled=!1,this.castShadow=!1,this.p=[],this.n=i,this.g=a,this.piso=s,this.count=0}lanza(e,t,i,a,{v:s=6,sube:r=5,vida:o=1.6,tam:l=1,abre:c=1,dir:u=null,color:d=null}={}){for(let h=0;h<a;h++){this.p.length>=this.n&&this.p.shift();let p=Math.random()*mt,g=s*(.35+Math.random()*.65)*c;this.p.push({x:e,y:t,z:i,vx:Math.cos(p)*g+(u?u[0]:0),vy:r*(.6+Math.random()*.7)+(u?u[1]:0),vz:Math.sin(p)*g+(u?u[2]:0),t:0,vida:o*(.7+Math.random()*.6),s:l*(.7+Math.random()*.6),a:Math.random()*6,b:Math.random()*6,w:4+Math.random()*12,c:d?d[h%d.length]:null})}}anima(e){if(!this.p.length){this.count=0;return}this.p=this.p.filter(i=>(i.t+=e)<i.vida);let t=0;for(let i of this.p){i.vy+=this.g*e,i.x+=i.vx*e,i.y+=i.vy*e,i.z+=i.vz*e,this.piso!==null&&i.y<this.piso&&i.vy<0&&(i.y=this.piso,i.vy*=-.42,i.vx*=.7,i.vz*=.7,i.w*=.6);let a=Math.min(1,(i.vida-i.t)*4)*i.s;df.set(i.a+i.t*i.w,i.b,i.t*i.w*.6),uf.compose(mf.set(i.x,i.y,i.z),Wv.setFromEuler(df),Xv.setScalar(Math.max(1e-4,a))),this.setMatrixAt(t,uf),i.c&&this.setColorAt(t,i.c),t++}this.count=t,this.instanceMatrix.needsUpdate=!0,this.instanceColor&&(this.instanceColor.needsUpdate=!0)}};function ii(n=90,e=.2,t={}){let i=new Bt(e,e,e*.26,18);return new Fn(i,Ve.oro({metalness:.55,roughness:.35,emissive:11035662,emissiveIntensity:.75}),n,t)}var ec=class extends Ke{constructor(e=40,t=Ur()){super(),this.l=[],this.libres=[];for(let i=0;i<e;i++){let a=new bn(new xn({map:t,transparent:!0,depthWrite:!1,opacity:0}));a.visible=!1,this.add(a),this.libres.push(a)}}suelta(e,t,i,{color:a=16777215,tam:s=1,crece:r=2,vida:o=1,v:l=[0,0,0],op:c=.6,suma:u=!1}={}){let d=this.libres.pop();d&&(d.visible=!0,d.position.set(e,t,i),d.material.color.set(a),d.material.blending=u?Kt:1,d.material.rotation=Math.random()*6,this.l.push({s:d,t:0,vida:o,tam:s,crece:r,v:l,op:c}),d.scale.setScalar(s))}anima(e,t=0,i=0){this.l=this.l.filter(a=>{a.t+=e;let s=a.t/a.vida;return s>=1?(a.s.visible=!1,a.s.material.opacity=0,this.libres.push(a.s),!1):(a.s.position.x+=(a.v[0]+t)*e,a.s.position.y+=(a.v[1]+i)*e,a.s.position.z+=a.v[2]*e,a.s.scale.setScalar(a.tam*(1+(a.crece-1)*Jh(s))),a.s.material.opacity=a.op*(s<.12?s/.12:Math.pow(1-s,1.3)),!0)})}};function qv(n){let e=new un,t=new us(n);e.add(new yt(new ut(20,24,16),new Lt({color:1772818,side:Zt})));let i=(s,r,o,l,c,u,d)=>{let h=new yt(new Jt(s,r),new Lt({color:new Le(u).multiplyScalar(d),side:Ot}));h.position.set(o,l,c),h.lookAt(0,0,0),e.add(h)};i(9,5,0,13,3,16769712,7),i(4,9,-13,5,4,16758903,4),i(4,9,13,5,2,16767408,4),i(14,2.4,0,4,-14,16747882,2.4),i(10,1.4,4,2,14,10470655,2.6),i(30,30,0,-12,0,2757132,1);for(let s=0;s<9;s++){let r=s/9*mt;i(1.1,1.1,Math.cos(r)*11,8,Math.sin(r)*11,16773584,14)}let a=t.fromScene(e,.035);return t.dispose(),pf(e),a}var jv=["ligera","media","alta"],Yh=class{constructor({calidad:e="auto",reduce:t=!1,alFallar:i=()=>{}}={}){this.canvas=document.createElement("canvas"),this.canvas.className="jg-cs-3d",this.canvas.setAttribute("aria-hidden","true"),this.ren=new ql({canvas:this.canvas,antialias:!0,powerPreference:"high-performance"}),this.ren.toneMapping=pa,this.ren.outputColorSpace=gn,this.ren.shadowMap.type=da,this.auto=e==="auto",this.reduce=t,this.alFallar=i;let a=matchMedia("(pointer:coarse)").matches||innerWidth<700;this.nivel=this.auto?a?1:2:Math.max(0,jv.indexOf(e)),this.env=qv(this.ren),this.esc=null,this.w=this.h=0,this.visible=!0,this.t=0,this.prev=0,this.muestras=[],this.lentos=0,this.vivo=!0,this.raton={x:0,y:0,sx:0,sy:0},this.canvas.addEventListener("webglcontextlost",s=>{s.preventDefault(),this.vivo&&this.alFallar("contexto")}),this.obs=new ResizeObserver(()=>this.mide()),this.ver=new IntersectionObserver(s=>{this.visible=s[s.length-1].isIntersecting}),this.ver.observe(this.canvas),this.alMover=s=>{let r=this.canvas.getBoundingClientRect();r.width&&(this.raton.x=Xt((s.clientX-r.left)/r.width*2-1,-1,1),this.raton.y=Xt((s.clientY-r.top)/r.height*2-1,-1,1))},!a&&!t&&addEventListener("pointermove",this.alMover,{passive:!0}),this.bucle=this.bucle.bind(this),this.raf=requestAnimationFrame(this.bucle)}pon(e,t){return this.quita(),this.esc=e,e.escena.environment=this.env.texture,t.prepend(this.canvas),this.host=t,this.obs.observe(t),this.w=this.h=0,this.aplica(),this.mide(),this.muestras=[],this.lentos=0,this.calienta=30,this.pinta(.016),e}quita(){this.host&&this.obs.unobserve(this.host),this.esc&&(this.esc.adios&&this.esc.adios(),pf(this.esc.escena)),this.esc=null,this.host=null,this.soltarFlor(),this.canvas.remove()}soltarFlor(){if(this.comp){for(let e of this.comp.passes)e.dispose&&e.dispose();this.comp.dispose(),this.comp=null}}aplica(){let e=this.nivel,t=this.esc;if(this.ren.shadowMap.enabled=e>=1,this.dpr=Math.min(devicePixelRatio||1,e===2?2:e===1?1.5:1),this.ren.toneMappingExposure=t.expo||1,this.soltarFlor(),t.escena.traverse(i=>{for(let a of[].concat(i.material||[]))a.needsUpdate=!0}),e===2&&t.flor!==0){let i=new qt(4,4,{type:nn,samples:4});this.comp=new Kl(this.ren,i),this.comp.addPass(new $l(t.escena,t.camara)),this.comp.addPass(this.florP=new ps(new xe(4,4),t.flor||.42,.7,t.umbral||1)),this.comp.addPass(new Ql)}t.nivel&&t.nivel(e),this.w=0}mide(){if(!this.host||!this.esc)return;let e=this.host.getBoundingClientRect(),t=Math.max(200,Math.round(e.width)),i=Math.max(160,Math.round(e.height));if(t===this.w&&i===this.h)return;this.w=t,this.h=i;let a=t*i*this.dpr*this.dpr,s=26e5,r=a>s?this.dpr*Math.sqrt(s/a):this.dpr;this.ren.setPixelRatio(r),this.ren.setSize(t,i,!1),this.comp&&(this.comp.setPixelRatio(r),this.comp.setSize(t,i),this.florP.setSize(t*r/2,i*r/2));let o=this.esc.camara;o.aspect=t/i,this.esc.mide&&this.esc.mide(t,i),o.updateProjectionMatrix(),this.pendiente=!0}pinta(e){let t=this.esc;if(!t)return;this.t+=e;let i=this.raton;i.sx=wt(i.sx,i.x,3,e),i.sy=wt(i.sy,i.y,3,e),t.anima(e,this.t),this.comp?this.comp.render(e):this.ren.render(t.escena,t.camara),t.despues&&t.despues()}bucle(e){if(!this.vivo)return;this.raf=requestAnimationFrame(this.bucle);let t=e-this.prev;if(this.prev=e,!this.esc||document.hidden){this.calienta=10;return}if(!this.visible&&!this.pendiente){this.calienta=10;let i=Math.min(.06,t/1e3);this.t+=i,this.esc.anima(i,this.t);return}this.pendiente=!1,this.pinta(Math.min(.06,Math.max(.001,t/1e3))),this.auto&&this.vigila(t)}vigila(e){if(this.calienta>0){this.calienta--;return}if(e>400||(this.muestras.push(e),this.muestras.length<60&&this.muestras.reduce((i,a)=>i+a,0)<4e3))return;let t=this.muestras.sort((i,a)=>i-a)[this.muestras.length>>1];if(this.muestras=[],t<27){this.lentos=0;return}++this.lentos<2||(this.lentos=0,this.nivel>0?(this.nivel--,this.aplica(),this.mide(),this.calienta=30):t>70&&(this.auto=!1,this.alFallar("lento")))}proyecta(e){let t=mf.copy(e).project(this.esc.camara);return{x:(t.x+1)/2*this.w,y:(1-t.y)/2*this.h,z:t.z}}fin(){if(this.vivo){this.vivo=!1,cancelAnimationFrame(this.raf),this.quita(),this.obs.disconnect(),this.ver.disconnect(),removeEventListener("pointermove",this.alMover),this.env.dispose();for(let e of ff)e.suelta();this.ren.dispose(),this.ren.forceContextLoss()}}},Un=(n,e,t,i)=>Math.atan(Math.max(t/n,e/(n*i)))*2*180/Math.PI;function On(n=40,e=0,t=5,i=10){let a=new cn(n,1.6,.1,400);return a.position.set(e,t,i),a}function Ii(n,{foco:e=[3,12,5],fuerza:t=420,color:i=16769976,relleno:a=.55,ancho:s=.62,mapa:r=1024,cerca:o=2,lejos:l=40}={}){let c=new fr(i,t,0,s,.7,2);c.position.set(...e),c.castShadow=!0,c.shadow.mapSize.set(r,r),c.shadow.bias=-6e-4,c.shadow.normalBias=.02,c.shadow.radius=4,c.shadow.camera.near=o,c.shadow.camera.far=l,n.add(c,c.target),n.add(new Ci(16768192,2756116,a));let u=new ei(10336511,.5);return u.position.set(-6,5,-8),n.add(u),c}function na(n,e,t,i=5,a=[.5,1.6]){let s=new Ke,r=Nn(i);for(let o=0;o<n;o++){let l=new bn(new xn({map:Hv(),color:t[o%t.length],transparent:!0,opacity:.12+r()*.3,blending:Kt,depthWrite:!1}));l.position.set(Ft(e[0],e[1],r()),Ft(e[2],e[3],r()),Ft(e[4],e[5],r())),l.scale.setScalar(Ft(a[0],a[1],r())),l.userData={o:l.material.opacity,f:r()*6,v:.4+r()},s.add(l)}return s.anima=o=>{for(let l of s.children)l.material.opacity=l.userData.o*(.7+.3*Math.sin(o*l.userData.v+l.userData.f))},s}var Yv={1:["#e9dfca","#7b6a52"],5:["#c8283c","#fff3dc"],10:["#2459b8","#fff3dc"],25:["#14805a","#fff3dc"],100:["#1b1518","#e8b65a"],500:["#6b2fa0","#ffd98a"]},jh={};function Jv(n){if(jh[n])return jh[n];let[e,t]=Yv[n],i=Gt(256,256,(r,o)=>{let l=o/2;r.fillStyle=e,r.fillRect(0,0,o,o),r.fillStyle=t;for(let c=0;c<8;c++)r.save(),r.translate(l,l),r.rotate(c*mt/8),r.fillRect(-15,-l,30,34),r.restore();r.strokeStyle=t,r.lineWidth=4,r.beginPath(),r.arc(l,l,82,0,mt),r.stroke(),r.setLineDash([5,9]),r.beginPath(),r.arc(l,l,72,0,mt),r.stroke(),r.fillStyle=t,r.font="900 "+(n>=100?58:72)+"px 'IBM Plex Sans',system-ui,sans-serif",r.textAlign="center",r.textBaseline="middle",r.fillText(n,l,l+4)}),a=Gt(256,16,(r,o,l)=>{r.fillStyle=e,r.fillRect(0,0,o,l),r.fillStyle=t;for(let c=0;c<8;c++)r.fillRect(c*32+9,0,14,l)});i.compartida=a.compartida=!0;let s={roughness:.5,metalness:0,envMapIntensity:.6};return jh[n]=[i,a].reverse().map(r=>({map:r,...s}))}var Zv=()=>new Bt(.36,.36,.085,36);function Kv(n){let[e,t]=Jv(n),i=new yt(Zv(),[new Dt(e),new Dt(t),new Dt(t)]);return i.castShadow=i.receiveShadow=!0,i}function ai(n){let e=new Ke,t=[],i=Math.round(n);for(let r of[500,100,25,10,5,1])for(;i>=r&&t.length<24;)t.push(r),i-=r;let a=8,s=Math.ceil(t.length/a);return t.forEach((r,o)=>{let l=Kv(r),c=Math.floor(o/a),u=o%a;l.position.set((c-(s-1)/2)*.78+Math.sin(o*7)*.02,.045+u*.088,Math.cos(o*5)*.02),l.rotation.y=o*1.3,e.add(l)}),e}function Li(n,e,t=8000552,i=1.5){let a=new Jt(n,e,Math.round(n/i*14),1),s=a.attributes.position,r=Nn(9),o=Array.from({length:8},()=>r()*mt);for(let c=0;c<s.count;c++){let u=s.getX(c);s.setZ(c,(Math.sin(u/i*mt)*.5+Math.sin(u/i*2.7+o[0])*.22)*i*.5)}a.computeVertexNormals();let l=new yt(a,new Ut({color:t,roughness:.85,sheen:1,sheenColor:new Le(16747130),sheenRoughness:.4,envMapIntensity:.35,side:Ot}));return l.receiveShadow=!0,l}var $v=kf(xf());var Qv=10;var $h={min:Qv,max:500,K:.11,ESPERA:1500,TOPE:100,AVISO:350};$h.VUELO=Math.log($h.TOPE)/$h.K*1e3;var n1=[{nombre:"F\xE1cil",cae:1/10,n:20,max:1e3},{nombre:"Medio",cae:1/5,n:15,max:500},{nombre:"Dif\xEDcil",cae:1/3,n:12,max:200},{nombre:"Extremo",cae:1/2,n:10,max:50}];var eu=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),ic=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];var Qh=n=>n.concat(n.slice(0,-1).reverse()),i1={filas:[8,12,16],riesgos:[{nombre:"Bajo",max:500},{nombre:"Medio",max:200},{nombre:"Alto",max:50}],tablas:{8:[[5.49,2.06,1.07,.98,.49],[12.8,2.95,1.28,.68,.39],[28.6,3.94,1.47,.29,.19]].map(Qh),12:[[9.85,2.95,1.57,1.37,1.08,.98,.49],[32.4,10.8,3.93,1.96,1.08,.58,.29],[167,23.6,7.98,1.97,.68,.19,.19]].map(Qh),16:[[15.7,8.84,1.96,1.37,1.37,1.17,1.08,.98,.49],[108,40.4,9.85,4.92,2.95,1.47,.98,.49,.29],[988,128,25.6,8.89,3.95,1.97,.19,.19,.19]].map(Qh)}};var vf=["\u2660","\u2665","\u2666","\u2663"],_f=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];function Bn({bufanda:n=0,corbatin:e=0,gafas:t=!1,copa:i=!1,salvavidas:a=!1}={}){let s=new Ke,r=new Ke;s.add(r);let o=new Ut({color:1778488,roughness:.55,clearcoat:.35,clearcoatRoughness:.5,envMapIntensity:.7}),l=new Dt({color:16643818,roughness:.8,envMapIntensity:.5}),c=new Ut({color:16748319,roughness:.4,clearcoat:.4,envMapIntensity:.6});ge(wn([[0,.06],[.34,.07],[.53,.2],[.6,.45],[.57,.72],[.47,.96],[.43,1.1],[.44,1.25],[.4,1.44],[.27,1.6],[.1,1.67],[0,1.675]],40),o,0,0,0,r),ge(new ut(.5,32,24),l,0,.5,.15,r).scale.set(.94,.9,.98);for(let M of[-1,1])ge(new ut(.235,24,18),l,M*.15,1.27,.25,r,!1).scale.set(.95,1.05,.82);let d=[];for(let M of[-1,1]){let f=new Ke;f.position.set(M*.155,1.33,.415),ge(new ut(.066,20,14),new Ut({color:724244,roughness:.1,clearcoat:1}),0,0,0,f,!1).scale.set(.9,1.15,.55),ge(new ut(.021,10,8),new Lt({color:16777215}),.02,.032,.036,f,!1),r.add(f),d.push(f);let y=ge(new $n(.06,20),new Lt({color:16748448,transparent:!0,opacity:.55}),M*.275,1.2,.385,r,!1);y.rotation.y=M*.62}let h=ge(new pi(.105,.26,20),c,0,1.225,.53,r);h.rotation.x=Math.PI/2,h.scale.set(1.15,1,.68);let p=[];for(let M of[-1,1]){let f=new Ke;f.position.set(M*.47,.98,0),ge(new ut(.3,20,14),o,M*.05,-.27,0,f).scale.set(.3,1.12,.62),r.add(f),p.push(f),ge(new ut(.17,18,12),c,M*.22,.055,.17,s).scale.set(.95,.36,1.35)}let g=ge(new pi(.16,.34,12),o,0,.22,-.54,r);if(g.rotation.x=-2.1,g.scale.z=.5,n){let M=new Dt({color:n,roughness:.9}),f=ge(new zt(.43,.105,12,36),M,0,1.02,.02,r);f.rotation.x=Math.PI/2,f.scale.set(1,1.04,1),s.punta=new Ke,s.punta.position.set(-.28,.98,.36),ge(new Rt(.17,.5,.07),M,0,-.24,.04,s.punta).geometry.translate(0,0,0),r.add(s.punta)}if(e){let M=Ve.laca(e);for(let f of[-1,1]){let m=ge(new pi(.13,.24,4),M,f*.13,1,.5,r);m.rotation.z=f*Math.PI/2,m.scale.z=.5}ge(new ut(.06,14,10),Ve.oro(),0,1,.54,r)}if(t){let M=Ve.mate(7025944),f=Ve.laton();ge(new ut(.455,28,16,0,mt,0,Math.PI*.46),M,0,1.27,-.03,r).scale.set(1,1,1.03);for(let y of[-1,1]){let S=ge(new zt(.115,.03,10,24),f,y*.135,1.545,.31,r);S.rotation.x=-.62;let v=ge(new $n(.11,20),new Ut({color:9427199,roughness:.05,metalness:.2,clearcoat:1}),y*.135,1.545,.312,r,!1);v.rotation.x=-.62,ge(new ut(.13,14,10),M,y*.42,1.2,0,r).scale.set(.5,1.2,1)}}if(i){let M=Ve.laca(1182994,{roughness:.6,clearcoat:.3}),f=new Ke;f.position.set(0,1.6,-.02),f.rotation.set(-.06,0,.1),ge(new Bt(.42,.42,.035,36),M,0,0,0,f),ge(new Bt(.3,.27,.42,36),M,0,.22,0,f),ge(new Bt(.283,.279,.09,36),Ve.laca(11740730),0,.07,0,f),r.add(f)}if(a){s.flota=new Ke,s.flota.visible=!1,r.add(s.flota);let M=ge(new zt(.62,.17,14,40),Ve.laca(16774372),0,.62,0,s.flota);M.rotation.x=Math.PI/2;for(let f=0;f<4;f++)ge(new zt(.62,.176,14,12,.62),Ve.laca(14693423),0,.62,0,s.flota).rotation.set(Math.PI/2,0,f*mt/4)}return s.cuerpo=r,s.anima=({aletas:M=0,mira:f=[0,0],ojos:m=1,feliz:y=!1,triste:S=!1,ladea:v=0,sq:A=0}={})=>{p[0].rotation.z=-.16-M*1.5,p[1].rotation.z=.16+M*1.5;for(let[b,T]of d.entries())T.position.x=(b?1:-1)*.155+f[0]*.03,T.position.y=1.33+f[1]*.03,T.scale.y=y?.35:S?.7:m,T.rotation.z=S?b?-.35:.35:0;r.rotation.z=v,r.scale.set(1+A*.2,1-A*.24,1+A*.2)},s.anima(),s}function ac(){let n=new Ke,e=Ve.laca(13904437),t=Ve.laca(16773334),i=Ve.laton(),a=ge(wn([[0,-2.35],[.1,-2.33],[.2,-1.8],[.38,-.9],[.55,.1],[.6,.8],[.56,1.3],[.42,1.55],[0,1.6]],40),e,0,0,0,n);a.rotation.z=-Math.PI/2,a.scale.set(1.04,1,.94);let s=ge(wn([[.585,.35],[.617,.8],[.608,1.02]],40),t,0,0,0,n);s.rotation.z=-Math.PI/2,s.scale.set(1.045,1,.945),ge(new zt(.46,.06,12,36),i,1.5,0,0,n).rotation.y=Math.PI/2;let r=(S,v,A)=>{let b=new Qn,T=S,x=v;b.moveTo(-x/2,-T+.4),b.quadraticCurveTo(-x/2,-T,0,-T),b.quadraticCurveTo(x/2,-T,x/2,-T+.4),b.lineTo(x/2,T-.4),b.quadraticCurveTo(x/2,T,0,T),b.quadraticCurveTo(-x/2,T,-x/2,T-.4),b.closePath();let E=new Xi(b,{depth:.06,bevelEnabled:!0,bevelSize:.04,bevelThickness:.035,bevelSegments:3,curveSegments:14});return E.rotateX(Math.PI/2),new yt(E,A)},o=r(2.35,.95,e),l=r(2.75,1,e);o.position.set(.5,-.28,0),l.position.set(.66,.98,0);for(let S of[o,l])S.castShadow=S.receiveShadow=!0,n.add(S);for(let S of[-1,1]){for(let[A,b]of[[1.75,0],[.42,0]])for(let T of[.3,.86]){let x=ge(new Bt(.03,.03,1.24,8),i,T+b,.36,S*A,n);x.rotation.z=-.08}let v=ge(new $n(.34,32),new Dt({color:16765562,roughness:.5,metalness:.4}),.66,1.03,S*2,n,!1);v.rotation.x=-Math.PI/2}let c=r(.95,.52,t);c.position.set(-2.02,.12,0),c.castShadow=!0,n.add(c);let u=new Qn;u.moveTo(-.42,0),u.quadraticCurveTo(-.62,.82,-.12,.9),u.quadraticCurveTo(.2,.7,.42,0),u.closePath();let d=new yt(new Xi(u,{depth:.05,bevelEnabled:!0,bevelSize:.03,bevelThickness:.03,bevelSegments:2}),e);d.position.set(-1.98,.12,-.03),d.castShadow=!0,n.add(d);for(let S of[-1,1]){let v=ge(new Bt(.035,.035,.72,8),i,.75,-.66,S*.42,n);v.rotation.x=S*-.35;let A=ge(new zt(.17,.08,12,24),Ve.mate(1840408),.75,-.98,S*.55,n);ge(new ut(.11,14,10),i,.75,-.98,S*.55,n).scale.z=.7}let h=new Ke;h.position.set(1.66,0,0),n.add(h);let p=ge(new pi(.16,.34,20),i,.06,0,0,h);p.rotation.z=-Math.PI/2;let g=new Ke;h.add(g);for(let S=0;S<2;S++){let v=ge(new Zs(.085,.86,6,12),Ve.madera(),.02,0,0,g);v.geometry.translate(0,.52,0),v.scale.x=.35,v.rotation.x=S*Math.PI}let M=ge(new $n(1.06,40),new Lt({color:16771524,transparent:!0,opacity:.13,side:Ot,depthWrite:!1}),.03,0,0,h,!1);M.rotation.y=Math.PI/2;let f=ge(new zt(.33,.05,10,28),Ve.mate(5909012),-.32,.5,0,n);f.rotation.x=Math.PI/2,f.rotation.y=.1;let m=ge(new ut(.34,20,12,-.9,1.8,.7,.9),new Ut({color:12577279,transparent:!0,opacity:.4,roughness:.05,side:Ot,clearcoat:1,depthWrite:!1}),-.16,.42,0,n,!1);m.rotation.y=Math.PI/2;let y=Bn({gafas:!0,bufanda:16761415});return y.scale.setScalar(.62),y.position.set(-.36,-.16,0),y.rotation.y=Math.PI/2,n.add(y),n.piloto=y,n.giraHelice=(S,v=1)=>{g.rotation.x+=S*(4+42*v),g.visible=v<.8,M.material.opacity=.05+.13*v},n}function e_(){return Gt(4096,256,(n,e,t)=>{let i=e/37;ic.forEach((a,s)=>{let r=s*i,o=a===0?["#0f8a55","#0a6a40"]:eu.has(a)?["#c9182f","#9c0f22"]:["#211a20","#0f0b0e"],l=n.createLinearGradient(0,0,0,t);l.addColorStop(0,o[0]),l.addColorStop(1,o[1]),n.fillStyle=l,n.fillRect(r,0,i+1,t),n.fillStyle="#fff3dc",n.font="700 92px 'IBM Plex Sans',system-ui,sans-serif",n.textAlign="center",n.textBaseline="middle",n.save(),n.translate(r+i/2,t*.54),n.scale(.92,1.42),n.fillText(a,0,0),n.restore()}),n.fillStyle="#e8b65a";for(let a=0;a<37;a++)n.fillRect(a*i-2.5,0,5,t);n.fillRect(0,0,e,7),n.fillRect(0,t-7,e,7)},{aniso:16})}function t_(){return Gt(2048,128,(n,e,t)=>{let i=e/37;ic.forEach((s,r)=>{n.fillStyle=s===0?"#0d7c4b":eu.has(s)?"#ad1528":"#171216",n.fillRect(r*i,0,i+1,t)});let a=n.createLinearGradient(0,0,0,t);a.addColorStop(0,"#00000000"),a.addColorStop(1,"#000000b0"),n.fillStyle=a,n.fillRect(0,0,e,t)},{aniso:8})}function sc(){let n=new Ke,e=new Ke,t=new Ke;n.add(e,t);let i=Ve.laton(),a=Ve.madera({color:10121312}),s=Ve.madera();s.map=tc().clone(),s.map.repeat.set(6,1),s.map.needsUpdate=!0,ge(wn([[4.7,-1.05],[5.35,-1],[5.72,-.55],[5.78,.1],[5.66,.42],[5.4,.52],[5.12,.46],[5,.3]],128),s,0,0,0,e),ge(wn([[5,.3],[4.95,.16],[4.78,.06],[4.55,0],[4.2,-.16],[3.92,-.32],[3.9,-.7]],128),a,0,0,0,e);for(let[d,h,p]of[[5.03,.34,.05],[4.56,.015,.018],[3.93,-.3,.04]]){let g=ge(new zt(d,p,10,128),i,0,h,0,e);g.rotation.x=Math.PI/2}for(let d=0;d<8;d++){let h=d*mt/8+mt/16,p=ge(new cr(.13),i,Math.cos(h)*4.28,-.05,Math.sin(h)*4.28,e);p.scale.set(d%2?.75:2.1,.75,d%2?2.1:.75),p.rotation.y=-h+Math.PI/2}let r=ge(Kh(3.86,-.3,3.24,-.42),new Ut({map:e_(),roughness:.32,clearcoat:.8,clearcoatRoughness:.15,envMapIntensity:.7}),0,0,0,t,!1),o=ge(Kh(3.24,-.6,2.66,-.66),new Ut({map:t_(),roughness:.4,clearcoat:.6,envMapIntensity:.6}),0,0,0,t,!1);ge(wn([[3.24,-.42],[3.24,-.6]],128),i,0,0,0,t,!1).material.side=Ot;let l=new vn(new Rt(.62,.2,.035),i,37),c=new xt;for(let d=0;d<37;d++){let h=d*mt/37-Math.PI/2;c.makeRotationY(-h),c.setPosition(Math.cos(h)*2.95,-.54,Math.sin(h)*2.95),l.setMatrixAt(d,c)}l.castShadow=l.receiveShadow=!0,t.add(l);let u=Ve.madera({color:16767416});u.map=tc().clone(),u.map.repeat.set(4,1),u.map.needsUpdate=!0,ge(wn([[2.68,-.66],[2.66,-.42],[2.5,-.36],[1.6,-.06],[.9,.16],[.5,.3],[0,.32]],128),u,0,0,0,t);for(let[d,h,p]of[[2.62,-.4,.045],[1.62,-.045,.03],[.92,.17,.03]]){let g=ge(new zt(d,p,10,96),i,0,h,0,t);g.rotation.x=Math.PI/2}ge(wn([[.52,.28],[.46,.42],[.22,.5],[.16,.72],[.3,.86],[.34,.98],[.2,1.1],[.1,1.16],[.13,1.28],[.11,1.4],[0,1.45]],40),i,0,0,0,t);for(let d=0;d<4;d++){let h=new Ke;h.rotation.y=d*mt/4,t.add(h);let p=new $a([new O(.18,.9,0),new O(.6,.98,0),new O(1.05,.78,0),new O(1.28,.66,0)]);ge(new hr(p,18,.062,10),i,0,0,0,h),ge(new ut(.15,20,14),i,1.36,.64,0,h)}return n.fija=e,n.gira=t,n}function yf(n,e=.135){if(n.fase==="pista"){let r=(.9-n.r)/.035;return[4.8-.12*r,.09-.03*r+e]}if(n.fase==="reposo")return[2.97,-.62+e];let t=n.b,i=t*t*(3-2*t),a=4.68+(2.97-4.68)*i,s=a>4.55?.05:a>3.9?0-(4.55-a)*.49:a>3.24?-.32-(3.9-a)*.15:-.62;return[a,s+e+.62*Math.abs(Math.sin(t*Math.PI*3.5))*Math.pow(1-t,1.1)*Xt(t*8)]}var n_=2*Math.PI;var rc=n_/37;var Mf=n=>(n+.5)*rc-Math.PI/2;function i_({giro:n,suena:e,reduce:t,llega:i}){let a=new un,s=On(34,0,11,11);a.background=new Le(1706512),a.fog=new Dn(1706512,22,46),Ii(a,{foco:[2.5,14,6],fuerza:560,ancho:.5,relleno:.32}).target.position.set(0,0,0);let o=ge(new Jt(60,36),Ve.fieltro(739896),0,-1.05,10.9,a,!1);o.rotation.x=-Math.PI/2,ge(new Rt(60,.5,1.1),Ve.madera({color:12159600}),0,-.95,-7.2,a),ge(new Rt(60,.12,.12),Ve.laton(),0,-.68,-6.62,a);let l=Li(90,34,6164256,2.4);l.position.set(0,-2,-19),a.add(l);let c=na(26,[-20,20,-7,5,-17,-13],["#ffb65c","#ff6a4d","#ffe0a8","#c9405c","#6fd6c0"],11,[.7,2.2]);a.add(c);let u=sc();a.add(u);let d=Bn({corbatin:11740730,copa:!0});d.scale.setScalar(2.35),d.position.set(-5.6,-1.9,-8.6),d.rotation.y=.42,a.add(d);let h=ai(865),p=ai(240),g=ai(130);h.position.set(6.9,-1.03,-3.4),p.position.set(8.1,-1.03,-1.8),g.position.set(-7.2,-1.03,2.3);for(let X of[h,p,g])X.scale.setScalar(1.5),a.add(X);let M=ge(new ut(.135,28,20),new Ut({color:16775920,roughness:.12,clearcoat:1,envMapIntensity:1.2}),0,0,0,a),f=26,m=new Et,y=new Float32Array(f*6),S=new Float32Array(f*6),v=[];for(let X=0;X<f-1;X++)v.push(X*2,X*2+1,X*2+2,X*2+1,X*2+3,X*2+2);for(let X=0;X<f;X++){let ie=Math.pow(1-X/(f-1),2);S.set([ie,ie*.85,ie*.55,ie,ie*.85,ie*.55],X*6)}m.setAttribute("position",new $e(y,3)),m.setAttribute("color",new $e(S,3)),m.setIndex(v);let A=ge(m,new Lt({vertexColors:!0,transparent:!0,opacity:.5,blending:Kt,depthWrite:!1,side:Ot}),0,0,0,a,!1);A.frustumCulled=!1,A.receiveShadow=!1;let b=new Et,T=[],x=[];for(let X=0;X<=8;X++){let ie=-rc/2+rc*X/8;T.push(Math.cos(ie)*3.86,-.28,Math.sin(ie)*3.86,Math.cos(ie)*2.68,-.5,Math.sin(ie)*2.68),X<8&&x.push(X*2,X*2+2,X*2+1,X*2+1,X*2+2,X*2+3)}b.setAttribute("position",new $e(T,3)),b.setIndex(x);let E=ge(b,new Lt({color:$t("#ffd98a",1.5),transparent:!0,opacity:0,blending:Kt,depthWrite:!1,side:Ot}),0,0,0,u.gira,!1),C=Wn(16767370,1.6,0);a.add(C);let R=new In(16761963,0,9,1.6);a.add(R);let N=ii(110,.15,{g:-13,piso:-.95});a.add(N);let L=0,P=0,k=0,Y=0,U=1.6,V=new O(0,-.2,0),z=new O,q=new O,j=new O,ee=15,fe=-1,Ne=0,Xe=null,at={escena:a,camara:s,flor:.24,expo:1,mide(X,ie){U=X/ie,s.fov=Un(15.2,6.1,5.35,U),ee=15.2},anima(X,ie){let Se=performance.now(),Ye=n.giroEn(Se),be=n.posicion(Se);if(u.gira.rotation.y=-Ye,be){let[Ee,Be]=yf(be);if(j.set(Math.cos(be.ang)*Ee,Be,Math.sin(be.ang)*Ee),M.position.copy(j),M.rotation.y=-be.ang,M.rotation.z=Se/90,be.fase==="cae"&&be.rebote!==fe&&be.b>0&&be.b<1&&(fe=be.rebote,e("bola",1-be.b)),Ne&&Se>=Ne){Ne=0,n.queda(),L=Se,e("bola",.1),E.rotation.y=-Mf(n.idx);let tt=Xe;Xe=null,setTimeout(tt,450)}let F=be.fase==="pista"?be.s?1-be.s*.8:1:0;if(A.visible=F>.02,A.visible){let tt=m.attributes.position.array;for(let nt=0;nt<f;nt++){let D=be.ang+nt*.052*(.35+F),_=.1*(1-nt/f);tt.set([Math.cos(D)*Ee,Be+_,Math.sin(D)*Ee,Math.cos(D)*Ee,Be-_,Math.sin(D)*Ee],nt*6)}m.attributes.position.needsUpdate=!0,A.material.opacity=.55*F}}let et=L?.62+.38*Math.sin((Se-L)/170):0;E.material.opacity=wt(E.material.opacity,L?.55*et:0,8,X),C.position.copy(j),C.material.opacity=E.material.opacity*.6,R.position.set(j.x,j.y+1,j.z),R.intensity=E.material.opacity*9;let Je=be&&be.fase==="cae",oe=be&&be.fase==="pista"&&n.modo!=="reposo";P=wt(P,Je||L&&Se-L<2300?1:oe?.22:0,Je?2.6:1.7,X);let pe=Math.sin(ie*.22)*.1*(t?0:1)+(at.raton?at.raton.sx*.12:0),ue=rn(P),K=Math.PI/2+pe,Q=.7+.12*ue-(at.raton?at.raton.sy*.05:0),ye=ee*(1-.5*ue);q.set(j.x*.86*ue,.1-.45*ue,j.z*.86*ue-.35*(1-ue)),V.lerp(q,1-Math.exp(-5*X)),z.set(V.x+Math.cos(K)*Math.cos(Q)*ye,V.y+Math.sin(Q)*ye,V.z+Math.sin(K)*Math.cos(Q)*ye),s.position.copy(z),s.lookAt(V),Y=Math.max(0,Y-X);let me=Y?k:0;d.anima({aletas:me>0?.55+.4*Math.sin(ie*13):oe?.1+.04*Math.sin(ie*3):.03,mira:[Xt(j.x/4,-1,1),-.8],ojos:ie%3.7<.13?.12:1,feliz:me>0,triste:me<0,ladea:Math.sin(ie*(me>0?9:1.1))*(me>0?.07:.02)}),d.position.y=-1.9+(me>0?Math.abs(Math.sin(ie*7))*.5:0),c.anima(ie),N.anima(X)},arranca(){n.arranca(performance.now()),L=0,fe=-1,Y=0},lanza(X){return new Promise(ie=>{Xe=ie,Ne=n.lanza(X,performance.now()),fe=-1})},aborta(){n.modo==="sale"&&at.lanza(null)},fiesta(X,ie){ie>0&&(k=1,Y=3,N.lanza(j.x*.6,.4,j.z*.6,t?14:Math.min(100,26+Math.round(ie/8)),{v:3.4,sube:9,vida:2.2,tam:1.1}))},pierde(){k=-1,Y=1.8}};return at}var Or=n=>(n-1)*.86+.817,bf=(n,e)=>n-e/2;function Sf(n,e){let t=[],i=0;for(let s=0;s<e;s++)t.push({x:i-s/2,y:s*.86-.09-.21,i:s,j:i+1}),i+=n[s];t.push({x:i-e/2,y:Or(e),fin:!0});let a=(Math.random()-.5)*.06;return{pts:t,seg:-1,u:0,T:e<=8?.2:e<=12?.16:.13,n:e,x:a,y:-.86*1.1,x0:a}}function Ef(n,e,t){for(n.u+=e/(n.seg<0?.22:n.T);n.u>=1;){n.u-=1,n.seg++;let s=n.pts[n.seg];if(!s)return!0;if(s.fin)return n.x=s.x,n.y=s.y,!0;t(s)}let i=n.u,a=n.pts[n.seg+1];if(n.seg<0)n.x=n.x0+(a.x-n.x0)*i,n.y=-.86*1.1+(a.y+.86*1.1)*i*i;else{let s=n.pts[n.seg],r=.86*(a.fin?.15:.32);n.x=s.x+(a.x-s.x)*(1-Math.pow(1-i,1.4)),n.y=s.y+(a.y-s.y)*i*i-r*Math.sin(Math.PI*i)*(1-i*.4)}return!1}var s_=8,oc=14,r_=(n,e)=>{let t=Math.pow(Math.abs(n-e/2)/(e/2),.8),i=[255,206,92],a=[235,40,74];return`rgb(${i.map((s,r)=>Math.round(s+(a[r]-s)*t)).join(",")})`};function o_(){return Gt(1024,1024,(n,e,t)=>{let i=n.createRadialGradient(e/2,t*.06,20,e/2,t*.1,t);i.addColorStop(0,"#1c5a5c"),i.addColorStop(.4,"#0d3440"),i.addColorStop(1,"#0a1722"),n.fillStyle=i,n.fillRect(0,0,e,t),n.save(),n.translate(e/2,t*.02);for(let s=0;s<=28;s++){let r=Math.PI*(s/28),o=t*1.3;n.beginPath(),n.moveTo(0,0),n.lineTo(Math.cos(r-.014)*o,Math.sin(r-.014)*o),n.lineTo(Math.cos(r+.014)*o,Math.sin(r+.014)*o),n.closePath(),n.fillStyle=s%2?"#e8b65a12":"#e8b65a22",n.fill()}n.strokeStyle="#e8b65a3a";for(let s=110;s<1200;s+=120)n.lineWidth=s%240<120?5:2,n.beginPath(),n.arc(0,0,s,0,Math.PI),n.stroke();n.restore();let a=Nn(3);for(let s=0;s<9e3;s++)n.fillStyle=`rgba(255,255,255,${a()*.03})`,n.fillRect(a()*e,a()*t,2,2)})}function nu(n,e,t,i=!1){let a=new Ke,s=i?1.3:0,r=Or(n)+3+s,o=n+3.2,l=Ve.laton(),c=-(Or(n)/2-.75)-s/2;ge(new Rt(o,r,.3),new Ut({map:o_(),roughness:.75,clearcoat:.12,clearcoatRoughness:.6,envMapIntensity:.35}),0,c,-.42,a,!1);for(let v of[-1,1])ge(new Rt(.34,r+.5,.95),Ve.madera(),v*(o/2+.12),c,-.12,a),ge(new Bt(.07,.07,r+.5,12),l,v*(o/2-.08),c,.3,a),ge(new ut(.24,20,14),l,v*(o/2+.12),c+r/2+.4,0,a);ge(new Rt(o+.6,.34,.95),Ve.madera(),0,c+r/2+.12,-.12,a),ge(new Rt(o+.6,.34,1.2),Ve.madera(),0,c-r/2-.1,0,a);let u=ge(new zt(.42,.09,14,40),l,0,.86*1.35,0,a);u.rotation.x=Math.PI/2-.25;let d=n*(n+5)/2,h=new vn(new Bt(.09*.75,.09*1.05,.5,16),new Dt({color:16777215,metalness:1,roughness:.22,envMapIntensity:1.3}),d),p=new vn(new ut(.09*1.12,16,12),new Dt({color:16777215,metalness:1,roughness:.16,envMapIntensity:1.5}),d),g=new xt,M=new xt().makeRotationX(Math.PI/2),f=new Le(15317868),m=[],y=0;for(let v=0;v<n;v++){m.push(y);for(let A=0;A<v+3;A++){let b=A-(v+2)/2,T=-v*.86;g.makeTranslation(b,T,0).multiply(M),h.setMatrixAt(y,g),g.makeTranslation(b,T,.25),p.setMatrixAt(y,g),h.setColorAt(y,f),p.setColorAt(y,f),y++}}h.castShadow=!0,a.add(h,p);let S=[];for(let v=0;v<=n;v++){let A=r_(v,n),b=t(e[v]),T=Gt(192,i?432:160,(R,N,L)=>{let P=R.createLinearGradient(0,0,0,L);P.addColorStop(0,A),P.addColorStop(1,A),R.fillStyle=P,R.fillRect(0,0,N,L),R.fillStyle="#ffffff38",R.fillRect(0,0,N,12),R.fillStyle="#00000030",R.fillRect(0,L-18,N,18),R.fillStyle="#26070d",R.textAlign="center",R.textBaseline="middle";let k=i?164:92;do R.font=`900 ${k}px 'IBM Plex Sans',system-ui,sans-serif`,k-=4;while(R.measureText(b).width>(i?L-60:N-18));R.translate(N/2,L/2+2),i&&R.rotate(-Math.PI/2),R.fillText(b,0,0)},{aniso:8}),x=new Dt({map:T,emissiveMap:T,emissive:16777215,emissiveIntensity:.42,roughness:.4}),E=new Dt({color:A,roughness:.4,emissive:A,emissiveIntensity:.25}),C=ge(new Rt(.9,.76+s,.62),[E,E,E,E,x,E],bf(v,n),-Or(n)-.42-s/2,.02,a);C.userData={y:C.position.y,g:0,mat:x,lado:E},S.push(C)}return a.clavos={cl:h,cab:p,id:m,base:f},a.casillas=S,a.alto=r,a.ancho=o,a.cy=c,a.alta=i,a}function l_({n,tabla:e,textoMult:t,suena:i,cae:a,reduce:s}){let r=new un,o=On(36,0,0,20);r.background=new Le(1444370);let l=null,c=new Map;Ii(r,{foco:[6,5,20],fuerza:2300,ancho:.8,relleno:.9,lejos:60});let u=Li(80,50,7148070,2.2);u.position.set(0,-6,-7),r.add(u);let d=Bn({corbatin:15251034,copa:!0});d.scale.setScalar(3.1),r.add(d);let h=0,p=na(16,[-24,24,-14,8,-6,-4],["#ffb65c","#ff6a7d","#ffe0a8","#5ad0c0","#c9405c"],23,[.8,2.6]);r.add(p);let g=new Fn(new ut(.05,8,6),Ve.luz($t("#ffd98a",1.8)),120,{g:-9}),M=ii(80,.17,{g:-12});r.add(g,M);let f=[],m=[];for(let L=0;L<s_;L++){let P=new Ke;ge(new ut(.21,28,20),new Ut({color:16735622,emissive:16720992,emissiveIntensity:1.5,roughness:.12,clearcoat:1}),0,0,0,P),P.add(Wn(16734860,1.5,.75));let k=[];for(let Y=0;Y<oc;Y++){let U=Wn(16732030,.62*(1-Y/oc)+.1,0);r.add(U),k.push(U)}P.visible=!1,P.cola=k,r.add(P),m.push(P)}let y=new In(16734854,0,7,1.7);r.add(y);let S=new Le(16773320).multiplyScalar(2.4),v=new Le,A=1.4,b=900,T=0,x=0,E=()=>A<1.05&&b/(n+2)<30;function C(L,P){l&&(r.remove(l),l.traverse(k=>{k.geometry&&k.geometry.dispose();for(let Y of[].concat(k.material||[]))Y.map&&!Y.map.compartida&&Y.map.dispose(),Y.dispose()})),n=L,e=P,l=nu(n,e,t,E()),r.add(l),c=new Map,R()}function R(){let L=l.alto/2+.75,P=A<1.05?n/2+.8:l.ancho/2+.6;N.D=26,d.visible=A>1.45,d.position.set(-(l.ancho/2+3.4),l.cy-l.alto/2-.2,.5),o.fov=Un(26,P,L,A),o.updateProjectionMatrix()}let N={escena:r,camara:o,flor:.45,expo:1.05,mide(L,P){A=L/P,b=L,l.alta!==E()?C(n,e):R()},anima(L,P){for(let z=f.length-1;z>=0;z--){let q=f[z],j=Ef(q,L,ee=>{c.set(l.clavos.id[ee.i]+ee.j,1);let fe=performance.now();fe-x>35&&(x=fe,i("clavo",Math.round(ee.i*16/n)))});if(q.g.position.set(q.x,-q.y,.06+Math.sin(q.y*5)*.03),q.g.children[0].rotation.z=-q.x*4,q.hist.unshift([q.x,-q.y]),q.hist.length=Math.min(q.hist.length,oc),q.g.cola.forEach((ee,fe)=>{let Ne=q.hist[fe];Ne&&ee.position.set(Ne[0],Ne[1],0),ee.material.opacity=Ne?.42*(1-fe/oc):0}),j){f.splice(z,1),q.g.visible=!1;for(let Ne of q.g.cola)Ne.material.opacity=0;m.push(q.g);let ee=l.casillas[q.res.casilla],fe=ee.userData;fe.g=1,T=Math.min(1,T+(q.res.mult>=10?1:.2)),q.res.pago>q.p&&(g.lanza(ee.position.x,ee.userData.y+.5,.4,s?6:18,{v:2.4,sube:5,vida:.9}),q.res.mult>=1.5&&(h=1.6),q.res.mult>=3&&M.lanza(ee.position.x,ee.position.y+.5,.5,Math.min(70,8+Math.round(q.res.mult*3)),{v:3,sube:8,vida:1.8,dir:[0,0,1.5]})),a(q)}}if(f.length){let z=f[f.length-1];y.position.set(z.x,-z.y,.9)}if(y.intensity=wt(y.intensity,f.length?9:0,10,L),c.size){let{cl:z,cab:q,base:j}=l.clavos;for(let[ee,fe]of c){let Ne=fe-L*2.4;v.copy(j).lerp(S,Math.max(0,Ne)),z.setColorAt(ee,v),q.setColorAt(ee,v),Ne<=0?c.delete(ee):c.set(ee,Ne)}z.instanceColor.needsUpdate=q.instanceColor.needsUpdate=!0}for(let z of l.casillas){let q=z.userData;if(q.g>0){q.g=Math.max(0,q.g-L*2);let j=q.g;z.position.y=q.y-Math.sin((1-j)*Math.PI)*.3,z.position.z=.02+Math.sin((1-j)*Math.PI)*.2,q.mat.emissiveIntensity=.42+j*1.5,q.lado.emissiveIntensity=.25+j}}if(g.anima(L),M.anima(L),p.anima(P),T=Math.max(0,T-L*1.8),h=Math.max(0,h-L),d.visible){let z=f[0],q=z?Xt((z.x-d.position.x)/8,0,1):.5;d.rotation.y=.5,d.anima({aletas:h?.6+.4*Math.sin(P*14):.04,mira:[q,z?Xt((-z.y-d.position.y-4)/6,-1,1):0],ojos:P%3.3<.12?.1:1,feliz:h>0,ladea:Math.sin(P*(h?9:1.2))*(h?.08:.02)})}let k=N.raton||{sx:0,sy:0},Y=s?0:Math.sin(P*.25)*.05+k.sx*.16,U=.05-k.sy*.07,V=N.D*(1-.02*T);o.position.set(Math.sin(Y)*V,l.cy+.15+Math.sin(U)*V,Math.cos(Y)*V),o.lookAt(Math.sin(P*40)*.05*T,l.cy+.15,0)},cambia(L,P){C(L,P)},suelta(L){let P=m.pop();if(!P){a(L);return}Object.assign(L,Sf(L.res.camino,n)),L.g=P,L.hist=[],P.visible=!0,P.position.set(L.x,-L.y,0),f.push(L)},get cayendo(){return f.length}};return C(n,e),N}var c_=n=>Math.log(Math.max(1,n))/Math.log(100),h_=[2,5,10,25,50],lc=[[0,2374266,13916026,16757611],[.16,2840232,9408472,16767392],[.36,993899,3108804,10476799],[.55,264742,928368,4891632],[.8,66056,198688,1719446],[1,4,131853,2890342]].map(([n,e,t,i])=>[n,new Le(e),new Le(t),new Le(i)]);function u_(){return Gt(512,256,(n,e,t)=>{n.fillStyle="#e9e2d2",n.fillRect(0,0,e,t);let i=Nn(77);for(let a=0;a<26;a++)n.fillStyle=`rgba(150,140,140,${.1+i()*.2})`,n.beginPath(),n.ellipse(i()*e,t*(.2+i()*.6),18+i()*50,12+i()*26,i()*3,0,mt),n.fill();for(let a=0;a<90;a++){let s=i()*e,r=i()*t,o=2+i()*11;n.fillStyle="#00000022",n.beginPath(),n.arc(s,r,o,0,mt),n.fill(),n.strokeStyle="#ffffff66",n.lineWidth=1.4,n.beginPath(),n.arc(s,r,o,2.4,5.2),n.stroke()}})}function d_(){let n=new Ke,e=Gt(512,64,(s,r,o)=>{for(let l=0;l<12;l++)s.fillStyle=l%2?"#fff1d8":"#d42a35",s.fillRect(l*r/12,0,r/12+1,o)}),t=ge(new ut(1.5,36,12,0,mt,0,Math.PI*.42),new Dt({map:e,side:Ot,roughness:.7}),0,2.2,0,n);t.scale.y=.85;let i=[];for(let s=0;s<12;s++){let r=s/12*mt;i.push(Math.cos(r)*1.44,2.52,Math.sin(r)*1.44,0,.75,0)}let a=new Et;return a.setAttribute("position",new $e(i,3)),a.setIndex([].concat(...Array.from({length:12},(s,r)=>[r*2,r*2+1,r*2+1]))),n.add(new yt(a,new Lt({color:16773592,wireframe:!0,transparent:!0,opacity:.7}))),n}function f_({reduce:n=!1,mini:e=!1}){let t=new un,i=On(38,0,1,13);t.fog=new Dn(16757611,40,150);let a={a:{value:new Le},b:{value:new Le},c:{value:new Le},sol:{value:1}},s=new yt(new ut(190,32,24),new kt({side:Zt,depthWrite:!1,fog:!1,uniforms:a,vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform vec3 a,b,c;uniform float sol;varying vec3 p;void main(){float y=p.y+.06;vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.16,.75,y));q=mix(q,c*.55,smoothstep(0.,-.35,y));float s=max(0.,dot(p,normalize(vec3(.62,.12,-.78))));q+=sol*(vec3(1.,.72,.38)*pow(s,180.)*2.2+vec3(1.,.5,.25)*pow(s,9.)*.42);gl_FragColor=vec4(q,1.);
#include <colorspace_fragment>
}`}));t.add(s);let r=new Ci(16777215,5583684,1.1),o=new ei(16769200,3.4);o.position.set(9,9,7),t.add(r,o);let l=new ei(9416959,1.2);l.position.set(-8,2,-6),t.add(l);let c=Nn(12),u=[];for(let B=0;B<900;B++){let J=c()*mt,Z=c()*1.5-.4,re=Math.sqrt(Math.max(0,1-Math.min(1,Z*Z)));u.push(Math.cos(J)*re*170,Z*150,Math.sin(J)*re*170)}let d=new Et;d.setAttribute("position",new $e(u,3));let h=new Hi(d,new Ti({map:Pi(),color:$t("#fff3dc",1.4),size:3,transparent:!0,opacity:0,depthWrite:!1,blending:Kt,fog:!1}));t.add(h);let p=new yt(new ut(13,40,28),new Dt({map:u_(),roughness:1,fog:!1,emissive:3353640}));t.add(p);let g=new bn(new xn({map:Pi(),color:16771520,transparent:!0,opacity:.35,blending:Kt,depthWrite:!1,fog:!1}));g.scale.setScalar(58),t.add(g);let M=new Ke;t.add(M);let f=ge(new Jt(420,260),new Dt({color:2766182,roughness:.22,metalness:.7,envMapIntensity:1.2}),0,-.25,-60,M,!1);f.rotation.x=-Math.PI/2;let m=120,y=ge(new Rt(m*2,.3,7),Ve.mate(2761776),0,-.14,0,M,!1),S=Gt(256,32,(B,J,Z)=>{B.fillStyle="#fff1d8",B.fillRect(20,11,130,10)},{repite:[40,1]});S.anisotropy=8;let v=ge(new Jt(m*2,.7),new Lt({map:S,transparent:!0}),0,.02,0,M,!1);v.rotation.x=-Math.PI/2;let A=60,b=new vn(new ut(.1,8,6),Ve.luz($t("#ffc46b",2.4)),A),T=new xt;M.add(b);let x=Gt(128,256,(B,J,Z)=>{B.fillStyle="#000",B.fillRect(0,0,J,Z);for(let re=6;re<Z;re+=12)for(let $=6;$<J;$+=12)c()<.55&&(B.fillStyle=["#ffd48a","#ffb35c","#fff0d0","#8fd0ff"][c()*4|0],B.globalAlpha=.5+c()*.5,B.fillRect($,re,7,7));B.globalAlpha=1}),E=150,C=new vn(new Rt(1,1,1),new Dt({color:3812434,emissiveMap:x,emissive:16777215,emissiveIntensity:1.1,roughness:.6}),E);M.add(C);let R=190,N=Array.from({length:E},()=>{let B=c()<.3;return{x:c()*R,z:B?-13-c()*9:-26-c()*40,w:2+c()*3.4,h:(B?2:4)+Math.pow(c(),2.2)*(B?4:15),d:2+c()*3}}),L=[];for(let B=0;B<64;B++){let J=B<40?.05+c()*.24:.3+c()*.12,Z=new bn(new xn({map:Ur(),transparent:!0,opacity:0,depthWrite:!1,fog:!1})),re=B%5===0?4:-6-c()*46;Z.scale.set(9+c()*15+-re*.24,5+c()*6+-re*.12,1),Z.userData={x:c()*120-60,h:J,z:re,o:.5+c()*.4},L.push(Z),t.add(Z)}let P=34,k=new vn(new Rt(1,.014,.014),new Lt({color:16777215,transparent:!0,opacity:.35,blending:Kt,depthWrite:!1,fog:!1}),P);k.frustumCulled=!1,t.add(k);let Y=Array.from({length:P},()=>({x:c()*44-22,y:c()*16-7,z:-9+c()*14,l:1+c()*3})),U=h_.map((B,J)=>{let Z=new Ke,re=["#ffcf6b","#ff9a4d","#ff5f7a","#c07aff","#7ad0ff"][J];Z.add(new yt(new zt(3.1,.13,14,72),Ve.luz($t(re,1.7),{fog:!1}))),Z.add(new yt(new zt(3.5,.035,8,72),Ve.luz($t(re,1.2),{fog:!1}))),Z.rotation.y=Math.PI/2-.35,Z.visible=!1;let $=new bn(new xn({map:Gt(256,128,(le,Te,Ge)=>{le.font="900 100px Anton,'IBM Plex Sans',system-ui,sans-serif",le.textAlign="center",le.textBaseline="middle",le.fillStyle="#fff",le.fillText("\xD7"+B,Te/2,Ge/2+4)}),color:$t(re,1.5),transparent:!0,depthWrite:!1,fog:!1}));return $.scale.set(2.6,1.3,1),$.position.y=4.4,Z.add($),t.add(Z),{m:B,g:Z,n:$}}),V=new Ke,z=ac();V.add(z),t.add(V);let q=Bn({gafas:!0,bufanda:16761415}),j=new Ke,ee=d_();q.scale.setScalar(.72),j.add(q,ee),j.visible=!1,t.add(j);let fe=new In(16747066,0,30,1.6);t.add(fe);let Ne=new ec(46),Xe=ii(90,.15,{g:-9}),at=new Fn(new Ks(.16),Ve.laca(12854319),40,{g:-10}),X=new Fn(new ut(.055,8,6),Ve.luz($t("#ffc25a",2.6),{fog:!1}),120,{g:-5});t.add(Ne,Xe,at,X);let ie=48,Se=new Et,Ye=new $e(new Float32Array(ie*6),3),be=new Float32Array(ie*6),et=[];for(let B=0;B<ie;B++){let J=Math.pow(1-B/(ie-1),1.5),Z=[1*J,(.35+.35*J)*J,.32*J];be.set([...Z,...Z],B*6),B<ie-1&&et.push(B*2,B*2+1,B*2+2,B*2+1,B*2+3,B*2+2)}Se.setAttribute("position",Ye),Se.setAttribute("color",new $e(be,3)),Se.setIndex(et);let Je=new yt(Se,new Lt({vertexColors:!0,transparent:!0,opacity:.85,side:Ot,blending:Kt,depthWrite:!1,fog:!1}));Je.frustumCulled=!1,t.add(Je);let oe={m:1,t:0,antes:!0},pe=0,ue=0,K=0,Q="espera",ye=0,me=0,Ee=0,Be=1.6,F=0,tt=!1,nt=0,D=new O,_=new Le,W={escena:t,camara:i,flor:.5,expo:1,mide(B,J){Be=B/J,i.fov=Un(13,5.6,4.7,Be)},pon(B){oe=B},reinicia(){Q="espera",ye=0,z.visible=!0,V.position.set(0,0,0),j.visible=!1,z.piloto.visible=!0,F=0,nt=0,pe=0,tt=!1,me=0},hito(B){me=Math.max(me,.14),X.lanza(V.position.x+1,V.position.y,0,n?8:34,{v:5,sube:3,vida:.9,dir:[-6,0,0]})},choque(){Q="choque",ye=0,me=n?0:1,z.visible=!1;let B=V.position;for(let J=0;J<9;J++)Ne.suelta(B.x+(Math.random()-.5)*1.6,B.y+(Math.random()-.5)*1.4,B.z+.6,{color:["#ffe08a","#ff9a3a","#ff5a2a"][J%3],tam:1.6,crece:2.6,vida:.5+Math.random()*.4,op:.6,suma:!0});for(let J=0;J<12;J++)Ne.suelta(B.x+(Math.random()-.5)*2,B.y+(Math.random()-.5)*1.6,B.z,{color:["#4a3a40","#6b5358","#2a2226"][J%3],tam:1.7,crece:2.8,vida:1.6+Math.random(),v:[-1.5+Math.random()*2,.6+Math.random(),0],op:.75});at.lanza(B.x,B.y,B.z,26,{v:7,sube:6,vida:1.8}),X.lanza(B.x,B.y,B.z,60,{v:10,sube:6,vida:1.1}),j.visible=!0,j.position.copy(B),j.scale.setScalar(.3),tt=!0,q.traverse(J=>{})},cobro(){Q="cobro",ye=0,z.piloto.visible=!1,j.visible=!0,j.position.set(V.position.x-.3,V.position.y+.8,0),j.scale.setScalar(.3),tt=!1,Xe.lanza(V.position.x,V.position.y+.5,.5,n?12:60,{v:4,sube:7,vida:1.8})},anima(B,J){let Z=Q==="espera"&&!oe.antes;ye+=B,pe=e?.1:wt(pe,oe.antes&&Q==="espera"?0:c_(oe.m),6,B);let re=Q!=="espera"?3:Z?20+26*pe:oe.falta!==void 0?15*(1-oe.falta)*(1-oe.falta):e?8:0;K=wt(K,re,Q==="espera"?2.4:1.5,B),ue+=K*B;let $=0;for(;$<lc.length-2&&pe>lc[$+1][0];)$++;let le=lc[$],Te=lc[$+1],Ge=Xt((pe-le[0])/(Te[0]-le[0]));a.a.value.copy(le[1]).lerp(Te[1],Ge),a.b.value.copy(le[2]).lerp(Te[2],Ge),a.c.value.copy(le[3]).lerp(Te[3],Ge),a.sol.value=1-.97*rn(pe*1.5),t.fog.color.copy(a.c.value),r.color.copy(_.copy(a.b.value).lerp(a.c.value,.5)),r.intensity=Ft(1.5,.8,pe),h.material.opacity=rn((pe-.3)*3),h.rotation.y=-ue*6e-4;let Ie=rn((pe-.4)/.5);p.position.set(Ft(70,34,Ie),Ft(-10,24,Ie),-110),p.rotation.y=J*.02,g.position.copy(p.position).setZ(-124),g.material.opacity=.4*Ie,p.visible=g.visible=Ie>.01;let Fe=1.1+120*Math.pow(pe,.9);M.position.y=-Fe,M.visible=pe<.62,f.position.x=0;let qe=ue;if(v.material.map.offset.x=qe/(m*2)*40%1,M.visible){let Me=Xt((pe-.02)*30);y.position.x=v.position.x=-Me*200;for(let ce=0;ce<A;ce++){let Pe=((ce>>1)*5-qe)%150;T.makeTranslation((Pe<-75?Pe+150:Pe)-Me*200,.12,ce%2?-3.2:3.2),b.setMatrixAt(ce,T)}b.instanceMatrix.needsUpdate=!0,N.forEach((ce,Pe)=>{let Ue=(ce.x-qe*.5)%R;Ue<0&&(Ue+=R),T.makeScale(ce.w,ce.h,ce.d),T.setPosition(Ue-R/2,ce.h/2-.3,ce.z),C.setMatrixAt(Pe,T)}),C.instanceMatrix.needsUpdate=!0}for(let Me of L){let ce=Me.userData,Pe=(ce.x-ue*(ce.z>0?1.1:22/(22-ce.z)))%130;Pe<-65&&(Pe+=130);let Ue=(ce.h-pe)*130+(ce.h>.29,0);Me.position.set(Pe,Ue,ce.z),Me.visible=Math.abs(Ue)<34,Me.material.opacity=Me.visible?ce.o*Xt((34-Math.abs(Ue))/12)*(ce.z>0?.3:1):0,Me.material.color.copy(a.c.value).lerp(_.set(16777215),.62)}let Qe=Xt((K-12)/30)*(n?.3:1);k.visible=Qe>.02,k.material.opacity=.35*Qe,k.visible&&(Y.forEach((Me,ce)=>{Me.x-=K*B*1.8,Me.x<-24&&(Me.x+=48,Me.y=Math.random()*16-7),T.makeScale(Me.l*(.5+Qe*1.6),1,1),T.setPosition(Me.x,Me.y,Me.z),k.setMatrixAt(ce,T)}),k.instanceMatrix.needsUpdate=!0);for(let Me of U){let ce=Math.log(Me.m)/.11-oe.t/1e3,Pe=ce*24;if(Me.g.visible=Q==="espera"&&Z&&Pe>-26&&Pe<74,Me.g.visible){Me.g.position.set(Pe,Pe>0?Pe*.1:Pe*.2,0);let Ue=Xt((74-Pe)/20)*(Pe<0?Xt((26+Pe)/26):1),ht=1+(Pe<0?-Pe*.02:0);Me.g.scale.setScalar(ht),Me.n.material.opacity=Ue}}let lt=Z?rn(oe.t/1500):0;Ee=wt(Ee,Z?.3+.1*pe:0,1.6,B);let H=n?0:1;if(Q==="espera"&&V.position.set(Math.sin(J*.7)*.18*lt*H,Ft(.05,.25+Math.sin(J*1.3)*.2*H,lt)+(Z?0:Math.abs(Math.sin(J*23))*.02*Xt(K/8)),0),Q==="cobro"&&(V.position.x+=B*(4+ye*26),V.position.y+=B*(1+ye*7),ye>1.6&&(z.visible=!1)),V.rotation.set(Math.sin(J*.9)*.11*lt*H,-.32,Ee),z.giraHelice(B,oe.antes&&Q==="espera"?oe.falta===void 0?e?1:.12:.2+.8*(1-oe.falta):1),z.piloto.anima({aletas:.05,mira:[.2,0],ojos:J%3.1<.12?.1:1}),z.piloto.punta&&z.piloto.punta.rotation.set(1.2+Math.sin(J*17)*.25,0,Math.sin(J*13)*.2),F=wt(F,Z?Math.min(1,oe.t/5e3):0,Q==="espera"?3:1.6,B),Je.visible=F>.01&&Q!=="choque",Je.visible){let Me=Ye.array,ce=V.position.x-1.9,Pe=V.position.y-.5;for(let Ue=0;Ue<ie;Ue++){let ht=Ue/(ie-1),At=ht*17*F,jt=Pe-5.6*F*(1-Math.exp(-ht*2.4*(.4+F*.6))),fn=.17*(1-ht*.4);Me.set([ce-At,jt+fn,-.1-ht*2.2,ce-At,jt-fn,-.1-ht*2.2],Ue*6)}Ye.needsUpdate=!0}if(Z&&Math.random()<B*14&&Ne.suelta(V.position.x-2.2,V.position.y-.55,0,{color:16770256,tam:.6,crece:3,vida:.9,v:[-9,-2,0],op:.24}),j.visible){let Me=Math.min(1,ye*2.4);j.scale.setScalar(Ft(.35,1.05,rn(Me))),ee.scale.set(rn(Me),.4+.6*rn(Me),rn(Me)),j.position.x=wt(j.position.x,0,1.2,B),j.position.y=wt(j.position.y,Q==="cobro"?-.7:-1.1,1.1,B)+(ye<.35?B*5:0),j.position.z=1,j.rotation.z=Math.sin(J*1.7)*.15,j.rotation.y=Math.sin(J*.6)*.25,q.anima({aletas:tt?.25+.1*Math.sin(J*20):.65+.35*Math.sin(J*11),feliz:!tt,triste:tt,ladea:Math.sin(J*2)*.05})}fe.intensity=Q==="choque"?240*Math.exp(-ye*4):0,fe.position.set(V.position.x,V.position.y,2),Ne.anima(B,-K*.2),Xe.anima(B),at.anima(B),X.anima(B),me=Math.max(0,me-B*1.7);let Re=W.raton||{sx:0,sy:0},he=me*me*.6,De=Z?rn(oe.t/4e3):0;D.set(Ft(1.6,-.6,De)+Re.sx*.9,Ft(1.5,.35,De)-Re.sy*.6,13),i.position.set(D.x+(Math.random()-.5)*he,D.y+(Math.random()-.5)*he,D.z),i.lookAt(Ft(.5,-.5,De)+(Math.random()-.5)*he,Ft(.95,-.35,De),0)}};return W}var Fi=3,p_=.5,tn=.34;function iu(n,e,t=0,i=mt,a=.62){let s=Nn(e),r=13,o=Array.from({length:r},()=>.86+s()*.26),l=b=>{let T=(b/mt%1+1)%1*r,x=Math.floor(T),E=T-x;return n*Ft(o[x%r],o[(x+1)%r],E)},c=Math.max(4,Math.round((i-t)/mt*40)),u=[],d=[],h=i-t>mt-.01,p=[[0,tn+.05],[.86,tn+.04],[.98,tn-.06],[1.04,.05],[.9,-.3],[.55,-a]];for(let[b,T]of p)for(let x=0;x<=c;x++){let E=t+(i-t)*x/c,C=l(E)*b;u.push(Math.cos(E)*C,T+(b>.1&&b<.95?Math.sin(E*5)*.015:0),Math.sin(E)*C)}for(let b=0;b<p.length-1;b++)for(let T=0;T<c;T++){let x=b*(c+1)+T,E=x+c+1;d.push(x,x+1,E,E,x+1,E+1)}if(!h)for(let b of[0,c])for(let T=1;T<p.length-1;T++){let x=b,E=T*(c+1)+b,C=E+c+1;b?d.push(x,C,E):d.push(x,E,C)}let g=new Et;g.setAttribute("position",new $e(u,3)),g.setIndex(d);let M=g.toNonIndexed();M.computeVertexNormals(),g.dispose();let f=[],m=M.attributes.position,y=new Le(16777215),S=new Le(9426165),v=new Le(3114692),A=new Le;for(let b=0;b<m.count;b++){let T=m.getY(b);T>tn-.03?A.copy(y):T>0?A.copy(S).lerp(y,T/tn*.6):A.copy(S).lerp(v,Xt(-T*2)),f.push(A.r,A.g,A.b)}return M.setAttribute("color",new $e(f,3)),M}var au=(n={})=>new Ut(Object.assign({vertexColors:!0,roughness:.35,clearcoat:.5,clearcoatRoughness:.3,envMapIntensity:.5,flatShading:!0,emissive:1789818,emissiveIntensity:.25},n));function m_(n,e){let t={sig:["#ffc94f","#3a1f00"],pasado:["#ffffff30","#ffffffb0"],meta:["#e23350","#fff3dc"],"":["#0b2f55e0","#dff3ff"]}[e],i=Gt(256,96,(s,r,o)=>{s.fillStyle=t[0],s.beginPath(),s.roundRect(8,10,r-16,o-20,38),s.fill(),s.strokeStyle=e==="sig"?"#fff3cf":"#ffffff40",s.lineWidth=4,s.stroke(),s.fillStyle=t[1],s.font="800 50px 'IBM Plex Sans',system-ui,sans-serif",s.textAlign="center",s.textBaseline="middle",s.fillText(n,r/2,o/2+3)}),a=new bn(new xn({map:i,transparent:!0,depthWrite:!1,depthTest:!1,fog:!1}));return a.scale.set(1.36,.51,1),a.renderOrder=5,a}function g_({d:n,n:e,etiquetas:t,suena:i,reduce:a=!1}){let s=new un,r=On(36,0,4,10);s.fog=new Dn(3105420,24,95),s.environmentIntensity=.45;let o={value:0},l={value:0};s.add(new yt(new ut(150,32,24),new kt({side:Zt,depthWrite:!1,fog:!1,uniforms:{t:o},vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform float t;varying vec3 p;
      float ola(float x,float s){return sin(x*2.1+s)*.5+sin(x*4.7-s*1.3)*.25+sin(x*9.1+s*.7)*.12;}
      void main(){float y=p.y;vec3 q=mix(vec3(.03,.14,.24),vec3(.008,.03,.11),smoothstep(-.02,.26,y));q=mix(q,vec3(.002,.005,.03),smoothstep(.25,.9,y));
      float a=atan(p.x,-p.z);
      for(int i=0;i<3;i++){float f=float(i);float c=.085+.075*f+ola(a*1.4+f*1.7,t*.16+f*2.)*.055;float d=y-c;float v=smoothstep(-.012,.012,d)*exp(-max(d,0.)*(9.-f*1.6));float r=.62+.38*sin(a*46.+ola(a*3.,t*.5)*7.+f*3.);
      vec3 k=mix(vec3(.1,1.,.62),mix(vec3(.2,.55,1.),vec3(.85,.3,1.),f*.5),clamp(d*4.5,0.,1.));q+=k*v*r*(.42-.09*f);}
      gl_FragColor=vec4(q,1.);
#include <colorspace_fragment>
}`})));let c=Nn(4),u=[];for(let K=0;K<420;K++){let Q=c()*mt,ye=.12+c()*.88,me=Math.sqrt(1-ye*ye);u.push(Math.cos(Q)*me*140,ye*140,Math.sin(Q)*me*140)}let d=new Et;d.setAttribute("position",new $e(u,3)),s.add(new Hi(d,new Ti({map:Pi(),color:15398655,size:2,transparent:!0,opacity:.9,depthWrite:!1,blending:Kt,fog:!1}))),s.add(new Ci(9226495,800088,.75));let h=new ei(16773336,1.7);h.position.set(-5,11,8),h.castShadow=!0,h.shadow.mapSize.set(1024,1024);let p=h.shadow.camera;p.left=-9,p.right=13,p.top=9,p.bottom=-9,h.shadow.bias=-8e-4,h.shadow.normalBias=.03,h.shadow.radius=4,s.add(h,h.target);let g=new ei(5111736,1.1);g.position.set(4,6,-12),s.add(g);let M=new yt(new Jt(260,190,1,1),new kt({transparent:!1,fog:!1,uniforms:{t:o,dx:l},vertexShader:"varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",fragmentShader:`uniform float t;varying vec3 w;
      vec2 g(vec2 p){vec2 s=vec2(0.);float a=.5;for(int i=0;i<5;i++){float f=float(i);vec2 d=vec2(cos(f*2.4+.6),sin(f*2.4+.6));float q=dot(p,d)*(1.1+f*.85)+t*(.9+f*.33);s+=d*cos(q)*a;a*=.72;p+=s*.12;}return s;}
      void main(){vec3 v=normalize(cameraPosition-w);float di=length(cameraPosition-w);float k=1./(1.+di*.035);vec2 e=g(w.xz*1.05)*.16*k;vec3 n=normalize(vec3(-e.x,1.,-e.y));
      float f=pow(1.-max(dot(n,v),0.),4.);vec3 R=reflect(-v,n);
      vec3 hondo=mix(vec3(.002,.018,.055),vec3(.006,.075,.13),clamp(.5+e.x*3.,0.,1.));
      vec3 ci=mix(vec3(.025,.12,.2),vec3(.006,.022,.09),smoothstep(0.,.45,R.y));float au=exp(-pow((R.y-.3+sin(R.x*5.+t*.2)*.06)*7.,2.));ci+=vec3(.05,.62,.38)*au*.55;
      vec3 q=mix(hondo,ci,clamp(f*1.1+.08,0.,1.));vec3 L=normalize(vec3(-5.,11.,-18.));q+=vec3(1.,.93,.8)*pow(max(dot(R,L),0.),220.)*1.3;
      q=mix(q,vec3(.026,.12,.2),smoothstep(26.,95.,di));gl_FragColor=vec4(q,1.);
#include <colorspace_fragment>
}`}));M.rotation.x=-Math.PI/2,M.position.z=-50,s.add(M);let f=new Ke;s.add(f);for(let K=0;K<22;K++){let Q=3+c()*9,ye=new pi(2.5+c()*5,Q,5+(c()*3|0),2),me=ye.attributes.position;for(let F=0;F<me.count;F++)me.setXYZ(F,me.getX(F)*(.8+c()*.4),me.getY(F),me.getZ(F)*(.8+c()*.4));let Ee=ye.toNonIndexed();Ee.computeVertexNormals(),ye.dispose();let Be=ge(Ee,new Dt({color:12576511,roughness:.7,flatShading:!0,envMapIntensity:.3}),K*9.5-60,Q*.36,-34-c()*20,f,!1);Be.rotation.y=c()*3}let m=260,y=new Float32Array(m*3),S=Array.from({length:m},()=>({x:c()*34-14,y:c()*14-1,z:c()*22-13,v:.5+c()*.8,f:c()*6})),v=new Et;v.setAttribute("position",new $e(y,3));let A=new Hi(v,new Ti({map:Pi(),color:16777215,size:.17,transparent:!0,opacity:.85,depthWrite:!1}));A.frustumCulled=!1,s.add(A);let b=new Ke;s.add(b);let T=[],x=[],E=0,C=!1,R=null,N=null,L=0,P=0,k=1.6,Y=null,U=null,V=0,z=0,q=K=>K===0?1.55:K===e?1.65:(1.12-.34*n)*(1-.01*K),j=K=>K===0||K===e?0:Math.sin(K*2.4)*.35,ee=(K,Q)=>Math.sin(Q*1.5+K*1.3)*.07,fe=Bn({bufanda:14693423,salvavidas:!0});s.add(fe);let Ne=new Fn(new ut(.06,8,6),new Ut({color:13496319,roughness:.05,clearcoat:1,emissive:3835576,emissiveIntensity:.5}),120,{g:-13}),Xe=new Fn(new ut(.045,6,5),Ve.mate(16777215,{emissive:8956620,emissiveIntensity:.4}),80,{g:-7}),at=ii(90,.13,{g:-12});s.add(Ne,Xe,at);let X=[];for(let K=0;K<5;K++){let Q=new yt(new zt(1,.03,6,48),new Lt({color:14677503,transparent:!0,opacity:0,depthWrite:!1,fog:!1}));Q.rotation.x=-Math.PI/2,Q.userData.t=9,s.add(Q),X.push(Q)}let ie=(K,Q)=>{let ye=X.reduce((me,Ee)=>Ee.userData.t>me.userData.t?Ee:me);ye.userData.t=0,ye.position.set(K,.03,Q)},Se=new In(16762714,0,5,1.6);s.add(Se);let Ye=Wn(16762714,3.4,0);s.add(Ye);function be(K){K.traverse(Q=>{Q.geometry&&!Q.isSprite&&Q.geometry.dispose();for(let ye of[].concat(Q.material||[]))ye.map&&!ye.map.compartida&&ye.map.dispose(),ye.dispose()}),b.remove(K)}function et(){for(let K of[...b.children])be(K);T=[],x=[];for(let K=0;K<=e;K++){let Q=new Ke,ye=q(K);if(Q.position.set(K*Fi,0,j(K)),ge(iu(ye,30+K*17+Math.round(n*100)),au(),0,0,0,Q),b.add(Q),T.push(Q),K===0){let me=new Ke;me.position.set(-1.7,tn-.1,-1.5);let Ee=Ve.mate(15398911,{flatShading:!0,emissive:2845344,emissiveIntensity:.18});ge(new or(1.35,2),Ee,0,.1,0,me),ge(new Bt(.55,.55,.9,16,1,!1),Ee,.72,.12,.82,me).rotation.set(Math.PI/2,0,-.72);let F=ge(new ut(.42,18,12),Ve.luz($t("#ffb050",1.5)),.98,.12,1.12,me,!1);F.scale.z=.4,F.rotation.y=.72,Q.add(me),ge(iu(2.7,8),au(),-2.1,-.04,-1.1,Q)}if(K===e){let me=new Ke;me.position.set(.55,tn,-.55),ge(new Rt(.95,.5,.62),Ve.madera(),0,.25,0,me);for(let Be of[-.3,.3])ge(new Rt(.09,.53,.66),Ve.laton(),Be,.26,0,me);let Ee=ge(new Bt(.31,.31,.95,24,1,!1,0,Math.PI),Ve.madera(),0,.52,-.3,me);Ee.geometry.rotateZ(Math.PI/2),Ee.geometry.translate(0,0,.3),Ee.rotation.x=-.9;for(let Be=0;Be<16;Be++)ge(new Bt(.11,.11,.03,16),Ve.oro({emissive:8014336}),(c()-.5)*.75,.5+c()*.12,(c()-.5)*.42,me).rotation.set(c()*1.2,0,c()*1.2);Q.add(me),me.add(Object.assign(Wn(16763226,2.4,.5),{})),me.children[me.children.length-1].position.y=.7,ge(new Bt(.03,.03,2.1,8),Ve.laton(),-.85,tn+1,-.6,Q),U=ge(new Jt(.95,.55,8,1),new Dt({color:14824272,side:Ot,roughness:.7}),-.38,tn+1.75,-.6,Q)}}oe(!0)}let Je="";function oe(K){let Q=E+":"+C+":"+e+":"+n;if(!(Q===Je&&!K)){Je=Q;for(let ye of x)be(ye);x=t.map((ye,me)=>{let Ee=me+1,Be=Ee<=E?"pasado":Ee===E+1&&C?"sig":Ee===e?"meta":"",F=m_(ye,Be);return F.userData={i:Ee,sig:Be==="sig",pasado:Ee<=E},b.add(F),F}),T.forEach((ye,me)=>{let Ee=ye.children[0].material;Ee.emissive.set(me>0&&me<=E?13208090:1789818),Ee.emissiveIntensity=me>0&&me<=E?.42:.25})}}function pe(){Y&&(be(Y.g),T[Y.i].visible=!0,Y=null),fe.flota.visible=!1}let ue={escena:s,camara:r,flor:.36,expo:1.12,mide(K,Q){k=K/Q,r.fov=Un(11.5,k<1?2.7:4.6,3.3,k)},coloca(K,Q,ye,me,Ee){pe(),n=Q,E=K,C=Ee,R=N=null,L=0;let Be=ye!==e||me!==t;e=ye,t=me,(Be||Q!==ue.dd)&&et(),ue.dd=Q,oe(!0)},juega(K){C=K,oe()},salta(K){R={desde:K,t:0,ok:null},P=0},aterriza(K){R&&(R.ok=K)},vuelve(){R=null},celebra(K){L=.001,C=!1,oe(),i("cobra",K>=2e3?5:K>=500?4:2),at.lanza(E*Fi,1.6,.4,a?14:70,{v:3,sube:7.5,vida:1.9})},anima(K,Q){o.value=Q;let ye=E*Fi,me=tn+ee(E,Q),Ee=j(E),Be={aletas:.05,ojos:Q%3.4<.12?.1:1,ladea:Math.sin(Q*1.3)*.025,sq:P},F=.95,tt=0;if(P=Math.max(0,P-K*4.5),R){R.t+=K;let Z=Math.min(1,R.t/p_),re=R.desde;if(ye=Ft(re,re+1,Z)*Fi,Ee=Ft(j(re),j(re+1),Z),me=tn+4*1.75*Z*(1-Z),F=1.4,Be={aletas:.3+.7*Math.sin(Z*Math.PI),sq:Z<.12?.7*(1-Z/.12):-.3*Math.sin(Z*Math.PI),mira:[.4,-.4]},Z>=1)if(R.ok===null)me=tn+.32+Math.sin(Q*20)*.05,Be={aletas:.7+.3*Math.sin(Q*34),ladea:Math.sin(Q*18)*.12,mira:[0,-1]};else if(R.ok)E=re+1,R=null,P=.9,i("aterriza",E),Xe.lanza(E*Fi,tn+.05,j(E),16,{v:2.2,sube:2,vida:.7}),oe(),me=tn+ee(E,Q),Be.aletas=.4,Be.sq=.9;else{N={i:re+1,t:0},R=null,C=!1,i("cruje");let $=new Ke,le=q(re+1);$.position.copy(T[re+1].position),[[0,2.2],[2.2,4.3],[4.3,mt]].forEach(([Te,Ge],Ie)=>{let Fe=ge(iu(le,30+(re+1)*17+Math.round(n*100),Te,Ge),au(),0,0,0,$);Fe.userData={a:(Te+Ge)/2,w:Ie}}),b.add($),T[re+1].visible=!1,Y={g:$,i:re+1},oe(),Xe.lanza(ye,tn,Ee,24,{v:2.6,sube:2.4,vida:.8})}}if(N){N.t+=K;let Z=Math.max(0,N.t-.32);ye=N.i*Fi,Ee=j(N.i),F=.8;for(let re of Y.g.children){let $=re.userData.a,le=rn(Z*1.3);re.position.set(Math.cos($)*le*.75,-le*.12+Math.sin(Q*1.7+$)*.04,Math.sin($)*le*.75),re.rotation.set(Math.sin($)*-.55*le,0,Math.cos($)*.55*le)}if(!Z)me=tn+Math.sin(Q*50)*.02,Be={aletas:1,mira:[0,-1],ladea:Math.sin(Q*44)*.08};else if(Z<.9)me=tn+.5*Z-7.5*Z*Z,Be={aletas:1,mira:[0,1]},tt=1,me<-.2&&!N.agua&&(N.agua=!0,i("chapuzon"),ie(ye,Ee),Ne.lanza(ye,.1,Ee,a?20:90,{v:3.2,sube:6.5,vida:1.1}));else{N.flota||(N.flota=!0,fe.flota.visible=!0,ie(ye,Ee),Ne.lanza(ye,.1,Ee,26,{v:2,sube:3,vida:.7}));let re=rn((Z-.9)*2.2);me=Ft(-2,-.62,re)+Math.sin(Q*2.2)*.06,Be={aletas:.75+.1*Math.sin(Q*24),triste:!0,ladea:Math.sin(Q*1.9)*.1},Math.random()<K*1.3&&ie(ye,Ee)}}if(L){L+=K;let Z=Math.max(0,1-L/2.6);me+=Math.abs(Math.sin(L*7))*.7*Z,F=.5+Math.sin(L*3.5)*.7*Z,Be={aletas:.6+.4*Math.sin(L*15),feliz:!0,ladea:Math.sin(L*7)*.1*Z}}fe.position.set(ye,me,Ee),fe.rotation.y=wt(fe.rotation.y,F,8,K),fe.anima(Be),fe.punta&&fe.punta.rotation.set(-.1+Math.sin(Q*3)*.06-(R?.7:0),0,.1),T.forEach((Z,re)=>{Z.position.y=ee(re,Q)-(re===E&&P?P*.12:0),Z.rotation.z=Math.sin(Q*1.1+re)*.02,Z.visible=!(Y&&Y.i===re)&&Math.abs(Z.position.x-V)<26});for(let Z of x){let re=Z.userData.i,$=Z.userData.sig?1.18+.07*Math.sin(Q*6):1;Z.position.set(re*Fi,tn+(re<=E?1:1.25)+ee(re,Q)+(re===e?.5:0),j(re)),Z.scale.set(1.36*$,.51*$,1),Z.visible=re!==E&&Math.abs(Z.position.x-V)<16&&!(N&&N.i===re)}let nt=C&&E<e;if(Se.position.set((E+1)*Fi,tn+.9,j(E+1)+.5),Se.intensity=wt(Se.intensity,nt?7:0,6,K),Ye.position.set((E+1)*Fi,tn+.1,j(E+1)),Ye.material.opacity=wt(Ye.material.opacity,nt?.3+.1*Math.sin(Q*4):0,6,K),U){let Z=U.geometry.attributes.position;for(let re=0;re<Z.count;re++)Z.setZ(re,Math.sin(Q*5+Z.getX(re)*6)*.07*(Z.getX(re)+.5));Z.needsUpdate=!0}for(let Z of X){Z.userData.t+=K;let re=Z.userData.t/1.7;Z.visible=re<1,re<1&&(Z.scale.setScalar(.6+re*3.2),Z.material.opacity=.55*(1-re))}V=wt(V,ye,3.2,K),z=wt(z,R?.25:0,3,K);let D=ue.raton||{sx:0,sy:0},_=k<1,W=_?-.62:-.2+D.sx*.12,B=_?1.7:2.6,J=11.5;r.position.set(V+B+Math.sin(W)*J*.94,2.5+z-D.sy*.4,Math.cos(W)*J*.94),r.lookAt(V+B,1.55+z,0),h.position.set(V-5,11,8),h.target.position.set(V+1.5,0,0),M.position.x=V,f.position.x=V*.82,S.forEach((Z,re)=>{Z.y-=Z.v*K,Z.y<-.2&&(Z.y+=13);let $=(Z.x-V*.8)%34;$<-14&&($+=34),v.attributes.position.setXYZ(re,V+$+Math.sin(Q+Z.f)*.3,Z.y,Z.z)}),v.attributes.position.needsUpdate=!0,Ne.anima(K),Xe.anima(K),at.anima(K)}};return ue.dd=n,et(),fe.rotation.y=.95,ue}var Br=360,zr=512,Tf={"\u2660":"#1a1620","\u2663":"#12382c","\u2665":"#c3182f","\u2666":"#c3182f"},xi="#c8923a",hc="#fffaf0",x_="#f7d9bd";function cc(n,e,t,i,a,s){n.save(),n.translate(t,i),s&&n.rotate(Math.PI);let r=a/100;n.scale(r,r),n.beginPath(),e==="\u2665"?(n.moveTo(0,48),n.bezierCurveTo(-18,22,-50,4,-50,-20),n.bezierCurveTo(-50,-50,-12,-56,0,-26),n.bezierCurveTo(12,-56,50,-50,50,-20),n.bezierCurveTo(50,4,18,22,0,48)):e==="\u2666"?(n.moveTo(0,-52),n.quadraticCurveTo(14,-22,40,0),n.quadraticCurveTo(14,22,0,52),n.quadraticCurveTo(-14,22,-40,0),n.quadraticCurveTo(-14,-22,0,-52)):e==="\u2660"?(n.moveTo(0,-52),n.bezierCurveTo(14,-26,50,-8,50,18),n.bezierCurveTo(50,42,16,44,5,24),n.quadraticCurveTo(8,42,20,50),n.lineTo(-20,50),n.quadraticCurveTo(-8,42,-5,24),n.bezierCurveTo(-16,44,-50,42,-50,18),n.bezierCurveTo(-50,-8,-14,-26,0,-52)):(n.arc(0,-26,22,0,7),n.moveTo(-2,10),n.arc(-25,10,22,0,7),n.moveTo(47,10),n.arc(25,10,22,0,7),n.moveTo(-8,-8),n.lineTo(8,-8),n.lineTo(6,22),n.quadraticCurveTo(8,42,20,50),n.lineTo(-20,50),n.quadraticCurveTo(-8,42,-6,22),n.closePath()),n.fill(),n.restore()}var gt=.31,dt=[.2,.335,.4,.5,.6,.665,.8],v_={2:[[.5,dt[0]],[.5,dt[6]]],3:[[.5,dt[0]],[.5,.5],[.5,dt[6]]],4:[[gt,dt[0]],[1-gt,dt[0]],[gt,dt[6]],[1-gt,dt[6]]],5:[[gt,dt[0]],[1-gt,dt[0]],[.5,.5],[gt,dt[6]],[1-gt,dt[6]]],6:[[gt,dt[0]],[1-gt,dt[0]],[gt,.5],[1-gt,.5],[gt,dt[6]],[1-gt,dt[6]]],7:[[gt,dt[0]],[1-gt,dt[0]],[.5,dt[1]],[gt,.5],[1-gt,.5],[gt,dt[6]],[1-gt,dt[6]]],8:[[gt,dt[0]],[1-gt,dt[0]],[.5,dt[1]],[gt,.5],[1-gt,.5],[.5,dt[5]],[gt,dt[6]],[1-gt,dt[6]]],9:[[gt,dt[0]],[1-gt,dt[0]],[gt,dt[2]],[1-gt,dt[2]],[.5,.5],[gt,dt[4]],[1-gt,dt[4]],[gt,dt[6]],[1-gt,dt[6]]],10:[[gt,dt[0]],[1-gt,dt[0]],[.5,.3],[gt,dt[2]],[1-gt,dt[2]],[gt,dt[4]],[1-gt,dt[4]],[.5,.7],[gt,dt[6]],[1-gt,dt[6]]]},Ni=(n,e)=>{n.beginPath(),e.forEach(([t,i],a)=>a?n.lineTo(t,i):n.moveTo(t,i)),n.closePath(),n.fill()};function Af(n,e,t){let i=t==="\u2665"||t==="\u2666",a=i?"#b3152b":"#1f2a52",s=i?"#1f2a52":"#b3152b",r={"\u2660":"#2a1c22","\u2665":"#d99a3c","\u2666":"#a8502a","\u2663":"#5a3420"}[t];n.save(),n.beginPath(),n.rect(-106,-186,212,186),n.clip();for(let o=0;o<13;o++){let l=-Math.PI*(o+.5)/13;n.fillStyle=o%2?"#f3e3c2":"#fbf1dc",n.beginPath(),n.moveTo(0,-40),n.arc(0,-40,260,l-.125,l+.125),n.closePath(),n.fill()}n.fillStyle=a,Ni(n,[[-106,8],[-106,-26],[-62,-62],[-24,-74],[24,-74],[62,-62],[106,-26],[106,8]]),n.fillStyle=xi;for(let o=0;o<4;o++)Ni(n,[[-106+o*13,-24+o*16],[0,40+o*15],[106-o*13,-24+o*16],[106-o*13,-29+o*16],[0,34+o*15],[-106+o*13,-29+o*16]]);n.fillStyle=hc,Ni(n,[[-40,-70],[0,26],[40,-70],[22,-82],[-22,-82]]),n.fillStyle=s,Ni(n,[[-25,-76],[0,0],[25,-76]]),n.fillStyle=xi;for(let o=0;o<3;o++)n.beginPath(),n.arc(0,-54+o*17,4.4,0,7),n.fill();n.fillStyle=r,e==="Q"?(n.beginPath(),n.moveTo(-44,-124),n.bezierCurveTo(-60,-92,-52,-66,-34,-62),n.lineTo(34,-62),n.bezierCurveTo(52,-66,60,-92,44,-124),n.closePath(),n.fill()):(n.beginPath(),n.roundRect(-41,-132,82,54,16),n.fill()),n.fillStyle="#e8bf9f",n.fillRect(-13,-92,26,24),n.fillStyle=x_,n.beginPath(),n.moveTo(-31,-132),n.lineTo(31,-132),n.lineTo(31,-108),n.quadraticCurveTo(29,-82,0,-76),n.quadraticCurveTo(-29,-82,-31,-108),n.closePath(),n.fill(),n.strokeStyle="#3a2024",n.lineWidth=2.6,n.lineCap="round",n.lineJoin="round";for(let o of[-1,1])n.beginPath(),n.moveTo(o*22,-121),n.quadraticCurveTo(o*14,-126,o*7,-120),n.stroke(),n.beginPath(),n.moveTo(o*21,-111),n.quadraticCurveTo(o*14,e==="Q"?-104:-107,o*7,-111),n.stroke(),e==="Q"&&(n.beginPath(),n.moveTo(o*20,-109),n.lineTo(o*25,-105),n.stroke(),n.fillStyle="#ef8f8a88",n.beginPath(),n.arc(o*20,-98,5.5,0,7),n.fill());if(n.beginPath(),n.moveTo(1,-116),n.lineTo(-4,-100),n.lineTo(3,-99),n.stroke(),n.fillStyle="#b3152b",e==="Q"?(n.beginPath(),n.moveTo(-8,-90),n.quadraticCurveTo(-3,-94,0,-91),n.quadraticCurveTo(3,-94,8,-90),n.quadraticCurveTo(0,-83,-8,-90),n.fill()):(n.beginPath(),n.moveTo(-7,-89),n.quadraticCurveTo(0,-86,7,-89),n.stroke()),n.fillStyle=r,e==="K"){n.beginPath(),n.moveTo(-32,-112),n.quadraticCurveTo(-26,-96,-11,-96),n.quadraticCurveTo(0,-92,11,-96),n.quadraticCurveTo(26,-96,32,-112),n.lineTo(27,-76),n.lineTo(0,-52),n.lineTo(-27,-76),n.closePath(),n.fill(),n.fillStyle="#b3152b",n.beginPath(),n.ellipse(0,-87,7.5,3,0,0,7),n.fill(),n.strokeStyle="#ffffff55",n.lineWidth=1.6;for(let o of[-12,0,12])n.beginPath(),n.moveTo(o,-78),n.lineTo(o*.5,-60),n.stroke()}if(e==="Q"){n.beginPath(),n.moveTo(-32,-134),n.quadraticCurveTo(-38,-106,-30,-98),n.quadraticCurveTo(-22,-126,4,-131),n.quadraticCurveTo(26,-126,31,-98),n.quadraticCurveTo(40,-108,32,-134),n.closePath(),n.fill(),n.fillStyle=xi;for(let o of[-1,1])n.beginPath(),n.arc(o*35,-92,5,0,7),n.fill(),Ni(n,[[o*35-4,-86],[o*35+4,-86],[o*35,-72]])}if(e==="J"&&(n.beginPath(),n.moveTo(-32,-133),n.lineTo(-33,-104),n.quadraticCurveTo(-24,-112,-22,-126),n.lineTo(22,-126),n.quadraticCurveTo(24,-112,33,-104),n.lineTo(32,-133),n.closePath(),n.fill()),e==="K"){n.fillStyle=xi,Ni(n,[[-39,-130],[-46,-172],[-24,-151],[0,-182],[24,-151],[46,-172],[39,-130]]),n.fillStyle=a,n.fillRect(-39,-140,78,6),n.fillStyle=s;for(let o of[-24,0,24])n.beginPath(),n.arc(o,-147,4.4,0,7),n.fill();n.fillStyle="#f4cf7c";for(let[o,l]of[[-46,-172],[0,-181],[46,-172]])n.beginPath(),n.arc(o,l,5.5,0,7),n.fill()}if(e==="Q"){n.fillStyle=xi;for(let o=-3;o<=3;o++)n.save(),n.translate(0,-128),n.rotate(o*.3),Ni(n,[[-6,0],[0,-52+Math.abs(o)*5],[6,0]]),n.fillStyle=o%2?s:a,n.beginPath(),n.arc(0,-50+Math.abs(o)*5,4.6,0,7),n.fill(),n.fillStyle=xi,n.restore();n.beginPath(),n.ellipse(0,-131,38,7,0,0,7),n.fill(),n.fillStyle=a,n.beginPath(),n.ellipse(0,-131,7,5.4,0,0,7),n.fill()}e==="J"&&(n.fillStyle=a,n.beginPath(),n.moveTo(-41,-130),n.quadraticCurveTo(-54,-168,-6,-170),n.quadraticCurveTo(48,-168,41,-130),n.closePath(),n.fill(),n.fillStyle=xi,n.fillRect(-41,-138,82,8),n.save(),n.translate(26,-138),n.rotate(.5),n.fillStyle=s,n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(-16,-30,4,-52),n.quadraticCurveTo(20,-28,0,0),n.fill(),n.strokeStyle=hc,n.lineWidth=2,n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(0,-26,4,-46),n.stroke(),n.restore()),n.fillStyle=Tf[t],cc(n,t,-78,-152,44),n.restore()}function Cf(n,e){let t=Br,i=zr,a=_f[e%13],s=vf[Math.floor(e/13)],r=Tf[s],o=e%13+1;n.fillStyle=hc,n.fillRect(0,0,t,i);let l=n.createLinearGradient(0,0,t,i);l.addColorStop(0,"#ffffff"),l.addColorStop(1,"#f4e9d3"),n.fillStyle=l,n.fillRect(0,0,t,i),n.strokeStyle="#c8923a70",n.lineWidth=2,n.beginPath(),n.roundRect(9,9,t-18,i-18,20),n.stroke();for(let c of[0,1])n.save(),c&&(n.translate(t,i),n.rotate(Math.PI)),n.fillStyle=r,n.textAlign="center",n.textBaseline="middle",n.font="800 66px 'IBM Plex Sans',system-ui,sans-serif",n.save(),n.translate(42,54),n.scale(a==="10"?.72:.94,1),n.fillText(a,0,0),n.restore(),cc(n,s,42,111,40),n.restore();if(n.fillStyle=r,o===1){n.save(),n.translate(t/2,i/2),n.strokeStyle=xi;for(let c=0;c<24;c++)n.save(),n.rotate(c*Math.PI/12),n.lineWidth=c%2?1.5:4,n.beginPath(),n.moveTo(0,-104),n.lineTo(0,c%2?-122:-134),n.stroke(),n.restore();n.lineWidth=3,n.beginPath(),n.arc(0,0,98,0,7),n.stroke(),n.restore(),n.fillStyle=r,cc(n,s,t/2,i/2+2,132)}else if(o<=10)for(let[c,u]of v_[o])cc(n,s,c*t,u*i,72,u>.51);else n.save(),n.translate(t/2,i/2),Af(n,a,s),n.save(),n.rotate(Math.PI),Af(n,a,s),n.restore(),n.strokeStyle=xi,n.lineWidth=3,n.strokeRect(-106,-186,212,372),n.lineWidth=1.2,n.strokeRect(-111,-191,222,382),n.fillStyle=xi,n.fillRect(-106,-2.5,212,5),n.restore()}function Df(n){let e=Br,t=zr;n.fillStyle=hc,n.fillRect(0,0,e,t),n.save(),n.beginPath(),n.roundRect(16,16,e-32,t-32,16),n.clip();let i=n.createLinearGradient(0,0,e,t);i.addColorStop(0,"#8c1830"),i.addColorStop(1,"#5a0c1e"),n.fillStyle=i,n.fillRect(0,0,e,t),n.strokeStyle="#e8b65a";let a=41;for(let s=0;s*a*.5<t+a;s++)for(let r=-1;r*a<e+a;r++){let o=r*a+(s%2?a/2:0),l=s*a*.5;n.fillStyle=i,n.beginPath(),n.arc(o,l,a/2,0,7),n.fill();for(let c of[20,14,8,3])n.globalAlpha=c>18?.9:.5,n.lineWidth=c>18?1.8:1.2,n.beginPath(),n.arc(o,l,c,0,7),n.stroke();n.globalAlpha=1}n.restore(),n.fillStyle="#6e1024",n.strokeStyle="#e8b65a",n.lineWidth=4,n.beginPath(),n.ellipse(e/2,t/2,74,96,0,0,7),n.fill(),n.stroke(),n.lineWidth=1.5,n.beginPath(),n.ellipse(e/2,t/2,65,87,0,0,7),n.stroke(),n.save(),n.translate(e/2,t/2+6),n.scale(1.25,1.25),n.fillStyle="#e8b65a",n.beginPath(),n.ellipse(0,6,27,38,0,0,7),n.fill(),n.fillStyle="#6e1024",n.beginPath(),n.ellipse(0,14,18,26,0,0,7),n.ellipse(-7,-14,8.5,9.5,0,0,7),n.ellipse(7,-14,8.5,9.5,0,0,7),n.fill(),n.fillStyle="#e8b65a",n.beginPath(),n.arc(-6,-13,3,0,7),n.arc(6,-13,3,0,7),n.fill(),Ni(n,[[-5,-7],[5,-7],[0,1]]),Ni(n,[[-12,4],[12,12],[12,4],[-12,12]]),n.fillRect(-20,-36,40,5),n.fillRect(-13,-52,26,18),n.restore(),n.strokeStyle="#e8b65a",n.lineWidth=3,n.beginPath(),n.roundRect(16,16,e-32,t-32,16),n.stroke()}var Pf=13815236,__=new Le(Pf),dc=1.4,kr=dc*zr/Br,su=null,ru={};function Rf(){if(su)return su;let n=new Qn,e=dc/2,t=kr/2,i=.1;n.moveTo(-e+i,-t),n.lineTo(e-i,-t),n.absarc(e-i,-t+i,i,-Math.PI/2,0),n.lineTo(e,t-i),n.absarc(e-i,t-i,i,0,Math.PI/2),n.lineTo(-e+i,t),n.absarc(-e+i,t-i,i,Math.PI/2,Math.PI),n.lineTo(-e,-t+i),n.absarc(-e+i,-t+i,i,Math.PI,Math.PI*1.5);let a=new es(n,5),s=a.attributes.position,r=a.attributes.uv;for(let o=0;o<s.count;o++)r.setXY(o,s.getX(o)/dc+.5,s.getY(o)/kr+.5);return su=a}function uc(n){if(ru[n])return ru[n];let e=Gt(Br,zr,t=>n==="dorso"?Df(t):Cf(t,n),{aniso:12});return e.compartida=!0,ru[n]=e}var ou=n=>new Dt({map:n,color:Pf,roughness:.6,envMapIntensity:.3}),ia=class extends Ke{constructor(e){super(),this.vuelta=new Ke,this.add(this.vuelta),this.cara=new yt(Rf().clone(),ou(uc(e??"dorso"))),this.dorso=new yt(Rf().clone(),ou(uc("dorso"))),this.dorso.rotation.y=Math.PI,this.cara.position.z=.006,this.dorso.position.z=-.006;for(let t of[this.cara,this.dorso])t.castShadow=t.receiveShadow=!0,t.customDepthMaterial=new ns({side:Ot,depthPacking:3201}),this.vuelta.add(t);this.giro=e==null?Math.PI:0,this.giroA=this.giro,this.c=e,this.v=null}pon(e){this.c=e,this.cara.material.map=uc(e),this.cara.material.needsUpdate=!0}},fc=new O;function y_(){return Gt(2048,1280,(n,e,t)=>{n.fillStyle="#0e5a42",n.fillRect(0,0,e,t);let i=n.createPattern(Zh().image,"repeat");n.globalAlpha=.3,n.globalCompositeOperation="multiply",n.fillStyle=i,n.fillRect(0,0,e,t),n.globalAlpha=1,n.globalCompositeOperation="source-over";let a=e/2,s=-t*.342;n.strokeStyle="#e8b65a",n.lineWidth=5;for(let o of[980,1100])n.beginPath(),n.arc(a,s,o,0,mt),n.stroke();n.lineWidth=2;for(let o of[966,1114])n.beginPath(),n.arc(a,s,o,0,mt),n.stroke();((o,l,c,u,d)=>{n.font=c,n.fillStyle=u,n.textAlign="center",n.textBaseline="middle";let h=[...o].map(M=>n.measureText(M).width+d),p=h.reduce((M,f)=>M+f,0),g=Math.PI/2+p/l/2;[...o].forEach((M,f)=>{g-=h[f]/l/2,n.save(),n.translate(a+Math.cos(g)*l,s+Math.sin(g)*l),n.rotate(g-Math.PI/2),n.fillText(M,0,0),n.restore(),g-=h[f]/l/2})})("BLACKJACK PAGA 3 A 2",1040,"400 64px Limelight,'IBM Plex Sans',serif","#f4d08a",7),n.strokeStyle="#e8b65a55",n.lineWidth=3;for(let o of[-1,1])for(let l=0;l<9;l++){let c=Math.PI/2+o*(.62+l*.022);n.beginPath(),n.moveTo(a+Math.cos(c)*700,s+Math.sin(c)*700),n.lineTo(a+Math.cos(c)*(940-l*14),s+Math.sin(c)*(940-l*14)),n.stroke()}},{aniso:8})}function M_({reduce:n=!1}){let e=new un,t=On(34,0,9,9);e.background=new Le(1312524),e.fog=new Dn(1312524,20,40),Ii(e,{foco:[2,13,5],fuerza:330,ancho:.62,relleno:.5}).target.position.set(0,0,-.4);let a=Li(60,26,6164256,2.1);a.position.set(0,2,-13),e.add(a);let s=na(18,[-14,14,-1,9,-11,-8],["#ffb65c","#ff6a4d","#ffe0a8","#6fd6c0"],31,[.5,1.5]);e.add(s);let r=new Qn;r.moveTo(-9.4,4.4),r.lineTo(9.4,4.4),r.quadraticCurveTo(9.2,-1.6,4.6,-4.5),r.quadraticCurveTo(0,-6.6,-4.6,-4.5),r.quadraticCurveTo(-9.2,-1.6,-9.4,4.4);let o=new es(r,24),l=o.attributes.position,c=o.attributes.uv;for(let U=0;U<l.count;U++)c.setXY(U,l.getX(U)/19+.5,(l.getY(U)+6.4)/11.875);let u=ge(o,new Dt({map:y_(),roughness:.95,envMapIntensity:.25}),0,0,0,e,!1);u.rotation.x=-Math.PI/2;let d=new Xi(r,{depth:.7,bevelEnabled:!0,bevelSize:.62,bevelThickness:.3,bevelSegments:8,curveSegments:40}),h=ge(d,Ve.madera({map:null,color:4857104}),0,-1.06,0,e);h.rotation.x=-Math.PI/2;let p=Bn({corbatin:11740730,copa:!0});p.scale.setScalar(2.35),p.position.set(0,-1.75,-6),e.add(p);let g=new Ke;g.position.set(5.6,0,-2.5),g.rotation.y=-.45,e.add(g),ge(new Rt(1.75,.95,2.5),Ve.laca(1708566),0,.48,0,g),ge(new Rt(1.8,.06,2.55),Ve.laton(),0,.97,0,g);let M=ge(new Jt(1.45,.7),ou(uc("dorso")),0,.42,1.26,g,!1);M.rotation.x=-.3;let f=new Ke;f.position.set(-5.7,.02,-2.3),f.rotation.y=.45,e.add(f);for(let U=0;U<9;U++){let V=new ia(null);V.vuelta.rotation.set(-Math.PI/2,0,0),V.position.y=.02+U*.025,V.rotation.y=Math.sin(U*9)*.05,f.add(V)}let m=new Ke;m.position.set(0,.02,-3.85),e.add(m),ge(new Rt(5,.14,.95),Ve.laca(1708566),0,.05,0,m),[100,25,10,5,1].forEach((U,V)=>{let z=ai(U*7>500?499:U*7);z.position.set((V-2)*.95,.12,0),m.add(z)});let y=ii(90,.14,{g:-12,piso:.1});e.add(y);let S=()=>Y.angosto?1.55:2.15,v={crupier:(U,V)=>[(U-(V-1)/2)*(V>4?.95:1.5),.03+U*.02,-1.95],mano:(U,V,z,q)=>[(V===1?0:(U?1:-1)*S())+(z-(q-1)/2)*(V>1?.56:q>3?.7:.95),.03+z*.02,1.55-z*.06]},A=[],b=[],T=[],x=[],E=0,C=0,R=0,N=-1,L=ge(new Jt(2,2),new Lt({map:Pi(),color:$t("#ffcf6b",1),transparent:!0,opacity:0,blending:Kt,depthWrite:!1}),0,.02,1.55,e,!1);L.rotation.x=-Math.PI/2,L.scale.set(2.9,2.3,1);let P=(U,V)=>{let z=new ia(U);return z.de=[5.4,.6,-1.6],z.position.set(...z.de),z.t=0,z.dur=n?.18:.44,z.giro=Math.PI,z.giroA=V?0:Math.PI,z.vuelta.rotation.x=-Math.PI/2,e.add(z),R=.45,z},k=()=>{A.forEach((U,V)=>U.a=v.crupier(V,A.length)),b.forEach((U,V)=>U.forEach((z,q)=>z.a=v.mano(V,b.length,q,U.length)))},Y={escena:e,camara:t,flor:.3,umbral:1,expo:1.05,mide(U,V){let z=U/V;Y.angosto=z<1.1,t.fov=Un(12.4,Y.angosto?3.5:5.6,3.75,z),k()},limpia(){for(let U of[...A,...b.flat()])U.de=U.position.toArray(),U.a=[-5.7,.5,-2.3],U.t=0,U.dur=.34,U.giroA=Math.PI,U.adios=!0,x.push(U);for(let U of T)U.a=[0,.1,U.gano?6.5:-3.9],U.adios=!0;A=[],b=[],N=-1},nManos(U){for(;b.length<U;)b.push([])},crupier(U){let V=P(U,U!=null);A.push(V),k()},mano(U,V){Y.nManos(U+1),b[U].push(P(V,!0)),k()},destapa(U){let V=A[1];V.pon(U),V.giroA=0,V.salta=1},separa(){let[U,V]=b[0];b=[[U],[V]];for(let z of[U,V])z.de=z.position.toArray(),z.t=0,z.dur=.4;k()},apuesta(U,V,z){let q=z===1?0:(U?1:-1)*S(),j=T.filter(Ne=>!Ne.adios&&Ne.i===U),ee=j.reduce((Ne,Xe)=>Ne+Xe.monto,0);if(j.forEach((Ne,Xe)=>{Ne.a=[q+Xe*.8,.02,3.25]}),ee>=V)return;let fe=ai(V-ee);fe.scale.setScalar(.92),fe.i=U,fe.monto=V-ee,fe.position.set(q,2.4,7),fe.a=[q+j.length*.8,.02,3.25],T.push(fe),e.add(fe)},activa(U){N=U},fin(U,V){E=U>0?-1:U<0?1:0,C=2.4,V.forEach((z,q)=>{let j=T.filter(Ne=>!Ne.adios&&Ne.i===q),ee=j.reduce((Ne,Xe)=>Ne+Xe.monto,0);if(!(z>0)){for(let Ne of j)Ne.a=[Ne.position.x*.3,.1,-3.9],Ne.adios=!0;return}for(let Ne of j)Ne.gano=!0;if(z<=ee||!j.length)return;let fe=ai(z-ee);fe.scale.setScalar(.92),fe.i=q,fe.monto=z-ee,fe.gano=!0,fe.position.set(0,.3,-3.6),fe.a=[j[j.length-1].a[0]+.85,.02,3.25],T.push(fe),e.add(fe)}),U>0&&y.lanza(0,.6,2.2,n?10:Math.min(80,16+Math.round(U/6)),{v:3.2,sube:7,vida:1.9})},ancla(U,V=0){return U==="crupier"?fc.set(0,.1,-.52).clone():fc.set(b.length>1?(V?1:-1)*S():0,.1,2.68).clone()},anima(U,V){for(let ee of[...A,...b.flat(),...x]){ee.t+=U;let fe=Jh(ee.t/ee.dur);if(ee.t<ee.dur)ee.position.set(Ft(ee.de[0],ee.a[0],fe),Ft(ee.de[1],ee.a[1],fe)+Math.sin(fe*Math.PI)*.7,Ft(ee.de[2],ee.a[2],fe)),ee.rotation.y=(1-fe)*2.4,ee.giro=Ft(Math.PI,ee.giroA,rn((ee.t/ee.dur-.35)/.65)),ee.adios&&(ee.giro=Ft(0,Math.PI,fe));else{ee.asentada||(ee.asentada=!0,ee.position.set(...ee.a));for(let[Ne,Xe]of[["x",0],["y",1],["z",2]])ee.position[Ne]=wt(ee.position[Ne],ee.a[Xe],12,U);ee.rotation.y=wt(ee.rotation.y,0,14,U),ee.giro=wt(ee.giro,ee.giroA,9,U),ee.salta=Math.max(0,(ee.salta||0)-U*2),ee.position.y+=Math.sin(Math.min(1,ee.salta)*Math.PI)*.9*U*10}ee.vuelta.rotation.set(-Math.PI/2+.1,0,0),ee.vuelta.rotateY(ee.giro),ee.vuelta.position.y=.09+Math.abs(Math.sin(ee.giro))*.62}for(let ee of x.filter(fe=>fe.t>fe.dur))e.remove(ee),ee.cara.geometry.dispose(),ee.dorso.geometry.dispose();x=x.filter(ee=>ee.t<=ee.dur);for(let ee of T)ee.position.x=wt(ee.position.x,ee.a[0],7,U),ee.position.z=wt(ee.position.z,ee.a[2],7,U),ee.position.y=wt(ee.position.y,ee.a[1],9,U),ee.adios&&Math.abs(ee.position.z-ee.a[2])<.08&&(e.remove(ee),ee.muerta=!0);T=T.filter(ee=>!ee.muerta);let z=b.length>1&&N>=0;L.position.x=wt(L.position.x,z?(N?1:-1)*S():0,9,U),L.material.opacity=wt(L.material.opacity,z?.6+.12*Math.sin(V*5):0,7,U),R=Math.max(0,R-U),C=Math.max(0,C-U);let q=C?E:0;p.anima({aletas:R?.3+.35*Math.sin(R*7):q>0?.35+.3*Math.sin(V*11):.05+.02*Math.sin(V*2),mira:[R?.6:Math.sin(V*.5)*.4,-.7],ojos:V%3.9<.12?.1:1,feliz:q>0,triste:q<0,ladea:Math.sin(V*(q>0?8:1))*(q>0?.05:.015)}),p.rotation.y=wt(p.rotation.y,R?.18:0,6,U),s.anima(V),y.anima(U);let j=Y.raton||{sx:0,sy:0};t.position.set(j.sx*.7,8.7-j.sy*.4,9.1),t.lookAt(j.sx*.1,.15,-.35)}};return Y}function b_({reduce:n=!1}){let e=new un,t=On(34,0,0,14);e.background=new Le(1312524),Ii(e,{foco:[2.5,7,13],fuerza:470,ancho:.6,relleno:.5}).target.position.set(0,-1.2,0);let a=Li(50,26,7148070,1.9);a.position.z=-5,e.add(a);let s=new Ke;s.position.set(0,-1.9,-2.6),e.add(s);let r=[];for(let f=0;f<5;f++){let m=Ve.luz($t(["#ff5a6e","#ffb347","#ffe08a","#5ad0c0","#ff5a6e"][f],1.3)),y=ge(new zt(3.6+f*.62,.055,10,80,Math.PI),m,0,0,0,s,!1);y.receiveShadow=!1,r.push(m)}for(let f=0;f<=14;f++){let m=f/14*Math.PI,y=ge(new Rt(2.9,.05,.05),Ve.laton({envMapIntensity:.6,roughness:.6}),Math.cos(m)*4.85,Math.sin(m)*4.85,-.1,s,!1);y.rotation.z=m}let o=new Ke;o.position.set(0,-2.95,0),e.add(o),ge(new Rt(26,.5,3),Ve.madera({color:8010278}),0,-.25,0,o),ge(new Rt(26,.09,.09),Ve.laton(),0,0,1.52,o),ge(new Rt(26,2.6,2.6),Ve.laca(2756118),0,-1.7,0,o);let l=[],c=[];for(let f=0;f<5;f++){let m=(f-2)*1.66,y=new ia(null);y.position.set(m,-1.72,.45),y.scale.setScalar(1.1),y.giro=y.giroA=Math.PI,y.sube=0,y.gana=0,y.apaga=0,e.add(y),c.push(y);let S=ge(new ut(.11,18,12),Ve.luz(new Le(5909016)),m,.05,1.3,o,!1);l.push(S),y.halo=Wn(16762714,3.6,0),y.halo.position.set(m,-1.7,.1),e.add(y.halo),ge(new Rt(1.5,.06,.5),Ve.laton(),m,.03,.45,o)}let u=ii(120,.14,{g:-11}),d=new Fn(new ut(.05,6,5),Ve.luz($t("#ffd98a",2)),80,{g:-4});e.add(u,d);let h=0,p=new Le(5909016),g=$t("#ffc94f",2.2),M={escena:e,camara:t,flor:.26,umbral:1,expo:1.05,mide(f,m){let y=f/m;t.fov=Un(14,4.5,y<1.1?3.6:3.55,y),t.setViewOffset(f,m,0,m*.07,f,m)},tapa(f){c[f].giroA=Math.PI},voltea(f,m){let y=c[f];y.pon(m),y.giroA=0,y.brinca=1},guarda(f,m){c[f].g=m},resultado(f){c.forEach((m,y)=>{m.ga=f&&f[y]?1:0,m.ap=f&&!f[y]?1:0})},fiesta(f){h=.6+f*.7,u.lanza(0,1.6,1.5,n?12:16+f*20,{v:4.5,sube:5,vida:2}),d.lanza(0,.4,1,12+f*12,{v:7,sube:3,vida:1})},rect(f,m){let y=(f-2)*1.66,S=dc*.56,v=kr*.57,A=m(fc.set(y-S,-1.72+v,.45)),b=m(fc.set(y+S,-1.72-v,.45));return{x:A.x,y:A.y,w:b.x-A.x,h:b.y-A.y}},anima(f,m){h=Math.max(0,h-f),c.forEach((S,v)=>{S.giro=wt(S.giro,S.giroA,11,f),S.sube=wt(S.sube,S.g?1:0,11,f),S.gana=wt(S.gana,S.ga||0,6,f),S.apaga=wt(S.apaga,S.ap||0,6,f),S.brinca=Math.max(0,(S.brinca||0)-f*3.2),S.position.y=-1.72+S.sube*.3+Math.sin(S.brinca*Math.PI)*.22+S.gana*Math.abs(Math.sin(m*4+v*.5))*.14,S.position.z=.45+S.sube*.35+Math.abs(Math.sin(S.giro))*.7,S.rotation.set(-.07,0,Math.sin(m*.8+v)*.006),S.vuelta.rotation.y=S.giro,S.halo.position.y=S.position.y,S.halo.material.opacity=Math.max(S.sube*.38,S.gana*(.5+.2*Math.sin(m*6)));let A=1-.62*S.apaga;S.cara.material.color.copy(__).multiplyScalar(A),l[v].material.color.copy(p).lerp(g,Math.max(S.sube,S.gana))}),r.forEach((S,v)=>{S.base||(S.base=S.color.clone());let A=h?.45+.75*(Math.sin(m*16-v*1.2)>0?1:0):.72+.2*Math.sin(m*1.4-v*.8);S.color.copy(S.base).multiplyScalar(A)}),u.anima(f),d.anima(f);let y=M.raton||{sx:0,sy:0};t.position.set(y.sx*.5,.35-y.sy*.25,14),t.lookAt(y.sx*.06,.05,0)}};return M}var va=5.1,si=mt/6,ms=.95,If={avion(){let n=new Ke,e=ac();e.scale.setScalar(.62),e.rotation.set(0,-.42,.3),n.add(e);let t=new Ke;n.add(t);for(let[i,a,s,r]of[[-.75,.42,.25,1.9],[.7,.36,.35,1.8],[0,.5,-.3,2.3],[.05,.3,.6,1.7]]){let o=new bn(new xn({map:Ur(),color:14268596,transparent:!0,depthWrite:!1,opacity:.85}));o.position.set(i,a,s),o.scale.set(r,r*.72,1),t.add(o)}return n.anima=(i,a)=>{e.position.y=1.55+Math.sin(a*1.4)*.09,e.rotation.x=Math.sin(a*.9)*.1,e.giraHelice(i,1),t.children.forEach((s,r)=>{s.position.x+=Math.sin(a*.5+r*2)*i*.06}),e.piloto.anima({mira:[.6,0],ojos:a%3<.12?.1:1})},n},pinguino(){let n=new Ke,e=new Ut({color:8830420,roughness:.18,clearcoat:1,envMapIntensity:.8,emissive:932949,emissiveIntensity:.7}),t=new Dt({color:11124684,roughness:.9});ge(wn([[0,-.12],[.75,-.1],[1.12,.05],[1.2,.2],[1.1,.28],[0,.3]],9),e,0,.1,0,n),ge(wn([[1.1,.27],[1.02,.35],[0,.37]],9),t,0,.1,0,n);for(let[a,s,r,o]of[[-.75,-.45,1.15,.3],[-.4,-.7,.8,.26],[.75,-.5,.7,.26]]){let l=ge(new Bt(0,o,r,5),e,a,.4+r/2,s,n);l.rotation.z=a*.12}let i=Bn({bufanda:14037311});return i.scale.setScalar(.92),n.add(i),n.anima=(a,s)=>{let r=s*.55%1,o=r<.4?Math.sin(r/.4*Math.PI):0;i.position.set(.05,.47+o*.5,.15),i.anima({aletas:o*.9+.05,sq:r>.4&&r<.5?(.5-r)*6:r>.94?(r-.94)*8:0,ojos:s%3.3<.12?.1:1,feliz:o>.3})},n},ruleta(){let n=new Ke,e=sc();e.scale.setScalar(.245),e.position.set(0,.95,0),e.rotation.x=.62,n.add(e),ge(wn([[.7,0],[.62,.08],[.3,.2],[.24,.6]],40),Ve.laton(),0,0,0,n);let t=ge(new ut(.17,16,12),new Ut({color:16775920,roughness:.1,clearcoat:1}),0,.22,0,e);return n.anima=(i,a)=>{e.gira.rotation.y=-a*.5,t.position.x=Math.cos(-a*2.1)*4.75,t.position.z=Math.sin(-a*2.1)*4.75},n},blackjack(){let n=new Ke;ge(new Bt(1.24,1.24,.06,48),Ve.fieltro(940610),0,.03,0,n);let e=[[0,-.34,.2,-.05],[25,.38,-.2,.08]].map(([a,s,r,o])=>{let l=new ia(a);return l.scale.setScalar(.92),l.position.set(s,.12+kr*.46+o,.1-s*.35),l.rotation.set(-.16,0,r),n.add(l),l}),t=ai(240),i=ai(35);return t.position.set(-.5,.06,.72),i.position.set(.62,.06,.72),t.scale.setScalar(.82),i.scale.setScalar(.82),n.add(t,i),n.anima=(a,s)=>e.forEach((r,o)=>{r.vuelta.position.y=Math.sin(s*1.5+o)*.045,r.vuelta.rotation.y=Math.sin(s*.8+o*1.4)*.12}),n},poker(){let n=new Ke,e=[9,10,11,12,0].map((i,a)=>{let s=new ia(i),r=(a-2)*.27;return s.scale.setScalar(.72),s.position.set(Math.sin(r)*1.6,.12+Math.cos(r)*1.6-.62,a*.05-.1),s.rotation.z=-r,n.add(s),s}),t=[0,1,2].map(i=>{let a=Ve.luz($t(["#ff5a6e","#ffe08a","#5ad0c0"][i],1.2)),s=ge(new zt(1.12+i*.17,.025,8,60,Math.PI),a,0,.7,-.45,n,!1);return s.receiveShadow=!1,a.base=a.color.clone(),a});return ge(new Bt(.6,.75,.18,40),Ve.laton(),0,.09,0,n),n.anima=(i,a)=>{e.forEach((s,r)=>s.vuelta.position.y=Math.max(0,Math.sin(a*2.2-r*.55))*.1),t.forEach((s,r)=>s.color.copy(s.base).multiplyScalar(.7+.5*Math.max(0,Math.sin(a*3-r))))},n},plinko(){let n=new Ke,e=8,t=nu(e,[5.5,2,1.1,1,.5,1,1.1,2,5.5],r=>String(r).replace(".",",")),i=.215;t.scale.setScalar(i),t.position.set(0,.1-(t.cy-t.alto/2)*i,0),t.rotation.x=-.1,n.add(t);let a=ge(new ut(.27,18,14),Ve.laca(14824272),0,0,.05,t),s=[1,-1,-1,1,1,1,-1,1];return n.anima=(r,o)=>{let l=o*.32%1.25*8.6,c=Math.min(8,Math.floor(l)),u=Math.min(1,l-c),d=0;for(let h=0;h<c;h++)d+=s[h]/2;c<8&&(d+=s[c]/2*u),a.position.x=d,a.position.y=-(Math.min(8,c+(c<8?u*u:0))*.86)+.3+(c<8?Math.sin(u*Math.PI)*.35:-.1),a.visible=l<10},n}};function S_(){let n=new Ke,e=10.4,t=2.3,i=Gt(1536,340,(p,g,M)=>{let f=p.createLinearGradient(0,0,0,M);f.addColorStop(0,"#5c1020"),f.addColorStop(1,"#2a0710"),p.fillStyle=f,p.fillRect(0,0,g,M),p.strokeStyle="#e8b65a",p.lineWidth=5,p.strokeRect(46,46,g-92,M-92),p.lineWidth=2,p.strokeRect(56,56,g-112,M-112),p.font="400 172px Limelight,'IBM Plex Sans',serif",p.textAlign="center",p.textBaseline="middle",p.shadowColor="#ff9a3c",p.shadowBlur=30,p.fillStyle="#ffe3a3",p.fillText("CASINO PRO",g/2,M/2+8)});ge(new Jt(e,t),new Dt({map:i,emissiveMap:i,emissive:16777215,emissiveIntensity:.75,roughness:.6}),0,0,0,n,!1);let a=[],s=27,r=5;for(let p=0;p<=s;p++)for(let g of[-1,1])a.push([(p/s-.5)*(e-.3),g*(t/2-.15)]);for(let p=1;p<r;p++)for(let g of[-1,1])a.push([g*(e/2-.15),(p/r-.5)*(t-.3)]);let o=new vn(new ut(.085,10,8),new Lt,a.length),l=new xt,c=new Le,u=$t("#ffd58a",1.9),d=new Le(7027224);a.forEach(([p,g],M)=>o.setMatrixAt(M,l.makeTranslation(p,g,.08))),n.add(o);let h=a.map(([p,g])=>Math.round(Math.atan2(g*3,p)/mt*a.length));return n.anima=p=>{let g=Math.floor(p*5);h.forEach((M,f)=>o.setColorAt(f,c.copy(((M+g)%3+3)%3?u:d))),o.instanceColor.needsUpdate=!0},n.anima(0),n}function E_({orden:n,i:e=0,cambia:t=()=>{},reduce:i=!1}){let a=new un,s=On(34,0,3,14);a.background=new Le(1181194),a.fog=new Dn(1181194,15,46),Ii(a,{foco:[1.5,10,12.5],fuerza:340,ancho:.4,relleno:.55}).target.position.set(0,1.2,va-.4);let o=Li(60,24,7148070,2.1);o.position.set(0,4,-11),a.add(o);for(let C of[-9,0,9]){let R=new In(16747088,9,14,1.6);R.position.set(C,1.5,-7.4),a.add(R)}let l=na(24,[-15,15,.5,9,-10,-7],["#ffb65c","#ff6a4d","#ffe0a8","#6fd6c0","#c9405c"],21,[.5,1.7]);a.add(l);let c=ge(new $n(26,64),new Ut({color:1312266,roughness:.42,clearcoat:.3,clearcoatRoughness:.35,envMapIntensity:.16}),0,-ms,0,a,!1);c.rotation.x=-Math.PI/2;for(let[C,R]of[[va+1.9,.05],[va-1.9,.035]]){let N=ge(new zt(C,R,8,120),Ve.laton(),0,-ms+.01,0,a,!1);N.rotation.x=Math.PI/2}let u=S_();u.position.set(0,3.15,-7.2),a.add(u);let d=new Ke;a.add(d);let h=[];n.forEach((C,R)=>{let N=new Ke,L=R*si;N.position.set(Math.sin(L)*va,0,Math.cos(L)*va),d.add(N),ge(wn([[1.5,-ms],[1.5,-ms+.14],[1.32,-ms+.2],[1.24,-.24],[1.4,-.12],[1.42,0],[0,0]],56),Ve.laca(2886162,{envMapIntensity:.6}),0,0,0,N);let P=ge(new $n(1.36,56),Ve.mate(4854816),0,.006,0,N,!1);P.rotation.x=-Math.PI/2;for(let[U,V]of[[1.425,-.05],[1.51,-ms+.08]]){let z=ge(new zt(U,.035,8,64),Ve.laton(),0,V,0,N);z.rotation.x=Math.PI/2}for(let U=0;U<24;U++){let V=U/24*mt,z=ge(new Bt(.018,.018,.5,6),Ve.laton(),Math.cos(V)*1.285,-.5,Math.sin(V)*1.285,N,!1);z.receiveShadow=!1}let k=If[C]();k.userData.k=R,N.add(k),N.obra=k,N.k=R;let Y=Wn(16759132,4.6,0);Y.position.set(0,1,-.6),N.add(Y),N.halo=Y,h.push(N)});let p=e,g=-e*si,M=g,f=!1,m=0,y=0,S=null,v=12,A=new mr,b=new xe,T=n.length,x=()=>(Math.round(-M/si)%T+T)%T,E={escena:a,camara:s,flor:.3,umbral:1,expo:1.08,mide(C,R){let N=C/R;E.estrecho=N<1.05,v=11,u.scale.setScalar(E.estrecho?.72:1),s.fov=Un(v,E.estrecho?2.15:4.6,E.estrecho?3.7:3.35,N),s.setViewOffset(C,R,0,R*(E.estrecho?.2:.155),C,R)},get idx(){return p},va(C){let R=-C*si-M;R-=Math.round(R/mt)*mt,M+=R,E.fija()},pasa(C){M-=C*si,M=Math.round(M/si)*si,E.fija()},fija(){let C=x();C!==p&&(p=C,t(C))},arrastra(C){f=!0,M+=C*.0052,E.fija()},suelta(){f=!1,M=Math.round(M/si)*si,E.fija()},toca(C,R){b.set(C,R),A.setFromCamera(b,s);let N=A.intersectObjects(h,!0)[0],L=N&&N.object;for(;L&&L.k===void 0;)L=L.parent;return L?L.k:-1},entra(){return y=1,new Promise(C=>{S=C,setTimeout(()=>{S===C&&(S=null,C())},620)})},anima(C,R){g=wt(g,M,f?16:6.5,C),d.rotation.y=g;for(let L of h){let P=Math.cos(g+L.k*si),k=rn(Xt((P-.5)*2));L.rotation.y=-g+Math.sin(g+L.k*si)*.35;let Y=.86+.24*k;L.obra.scale.setScalar(Y),L.obra.position.y=.05*k*(1+Math.sin(R*1.6)),L.halo.material.opacity=.16*k,P>-.35&&L.obra.anima&&L.obra.anima(k>.5?C:C*.6,R),L.visible=P>-.8}m=wt(m,y,5,C);let N=E.raton||{sx:0,sy:0};s.position.set(N.sx*.7*(1-m),Ft(3.1,2,m)-N.sy*.35,va+v*Ft(1,.34,m)),s.lookAt(N.sx*.15,Ft(E.estrecho?1.05:1.35,1.1,m),va-1),l.anima(R),i||u.anima(R)}};return E}var V1=Object.keys(If);export{Yh as Mundo,f_ as escenaAvion,M_ as escenaBlackjack,g_ as escenaHielo,l_ as escenaPlinko,b_ as escenaPoker,i_ as escenaRuleta,E_ as escenaSalon};
