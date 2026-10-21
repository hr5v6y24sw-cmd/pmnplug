import json,re,html,pathlib,collections
root=pathlib.Path(__file__).resolve().parents[1]/'dist/catalog'
# Retail terminology; originals are retained. These are translations, not official English product names.
raw='''gafas de sol|sunglasses
bolso de hombro|shoulder bag
bolso con asa superior|top-handle bag
bolso de mano|handbag
bolso bandolera|crossbody bag
bolsa de viaje|travel bag
bolso shopper|shopper bag
bolso cabás|tote bag
bolso bombonera|bucket bag
bolso tote|tote bag
cartera de mano|clutch
cartera plegada|folding wallet
porta tarjetas|cardholder
zapatos de salón|pumps
zapato de salón|pump
pendientes de aro|hoop earrings
pendiente de aro|hoop earring
colgante para bolso|bag charm
colgante/llavero|charm/keyring
charm/llavero|charm/keyring
piel de ternera|calfskin
piel de becerro|calfskin
piel de cordero|lambskin
piel de oveja|sheepskin
piel de cabra|goatskin
piel napa|nappa leather
piel cepillada|brushed leather
piel graneada|grained leather
piel granulada|grained leather
piel acharolada|patent leather
piel metalizada|metallic leather
piel de pelo|hair-on leather
pelo de ternera|calf hair
plata de ley|sterling silver
oro amarillo|yellow gold
oro blanco|white gold
oro rosa|rose gold
nácar blanco|white mother-of-pearl
de manga larga|with long sleeves
de manga corta|with short sleeves
sin mangas|sleeveless
manga larga|long sleeves
manga corta|short sleeves
mangas largas|long sleeves
mangas cortas|short sleeves
cuello redondo|crew neck
cuello alto|high neck
cuello vuelto|turtleneck
cuello en V|V-neck
cuello de pico|V-neck
cuello camisero|shirt collar
cuello chal|shawl collar
con capucha|with hood
sin capucha|without hood
botonadura doble|double-breasted fastening
botonadura simple|single-breasted fastening
botonadura sencilla|single-breasted fastening
pantalones cortos|shorts
pantalón corto|shorts
pantalón de chándal|track pants
pantalones de chándal|track pants
chaqueta de chándal|track jacket
pantalón de traje|suit trousers
pantalones de traje|suit trousers
chaqueta de punto|knitted jacket
tejido de punto|knit
punto acanalado|ribbed knit
punto fino|fine knit
forro polar|fleece
tejido técnico|technical fabric
algodón técnico|technical cotton
tejido vaquero|denim
sin tratar|raw
con cordones|with laces
de cordones|lace-up
cordones y de hebilla|laces and buckles
de doble cara|double-faced
doble cara|double-faced
con cremallera|with zip
cierre de cremallera|zip fastening
cuadros vichy|gingham checks
de rayas|striped
con rayas|with stripes
con estampado|with print
con bordado|with embroidery
con bordados|with embroidery
con motivo|with motif
con motivos|with motifs
con diseño|with design
con detalles|with details
con detalle|with detail
con logotipo|with logo
con logo|with logo
con distintivo|with signature detail
con nudo|with knot
con botones|with buttons
con botón|with button
con parche|with patch
con ribete|with trim
con ribetes|with trims
con volantes|with ruffles
con bolsillo|with pocket
con bolsillos|with pockets
con forro|with lining
con hebilla|with buckle
con tirantes|with straps
con fruncido|with gathering
con cristales|with crystals
con lentejuelas|with sequins
con tachuelas|with studs
con encaje|with lace
con aplicaciones|with appliqués
con apliques|with appliqués
con flecos|with fringe
con textura|with texture
con efecto|with effect
con solapa|with flap
con asas|with handles
con asa|with handle
con plataforma|with platform
con tacón|with heel
con cinturón|with belt
con abertura|with slit
con aberturas|with slits
con cuello|with collar
con cordón|with drawstring
con cadena|with chain
con colgante|with pendant
con colgantes|with pendants
con bandolera|with shoulder strap
con relleno|with padding
con capucha desmontable|with detachable hood
mezcla de|blend of
sombrero de pescador|bucket hat
gorro de pescador|bucket hat
gorra de béisbol|baseball cap
bolsa para móvil|phone bag
funda para móvil|phone case
funda para teléfono|phone case
funda para pasaporte|passport cover
collar para perro|dog collar
accesorios de mascotas|pet accessories
pequeña marroquinería|small leather goods
artículos de papelería|stationery
decoración de mesa|tableware
textil para el hogar|home textiles
guía de la ciudad de|city guide to
guía de la ciudad|city guide
guía de ciudad|city guide
guía de viajes|travel guide
guía de viaje|travel guide
libro de viaje|travel book
libros de tapa dura|hardcover books
libro de tapa dura|hardcover book
edición del artista|artist edition
edición de artistas|artist edition
edición limitada|limited edition
selección para ella|selection for her
selección para él|selection for him
regalos para ella|gifts for her
regalos para él|gifts for him
regalos de san valentín para él|Valentine’s gifts for him
regalos de san valentín para ella|Valentine’s gifts for her
regalos para san valentín|Valentine’s gifts
novedades mujer|women’s new arrivals
novedades hombre|men’s new arrivals
novedades en|new arrivals in
icónicos louis vuitton|Louis Vuitton icons
cazadoras y abrigos|jackets and coats
faldas y pantalones cortos|skirts and shorts
camisetas y sudaderas|T-shirts and sweatshirts
sombreros, gorros y guantes|hats and gloves
pañuelos de seda y bandanas|silk scarves and bandanas
baúles y maletas|trunks and luggage
maletas con ruedas|wheeled luggage
accesorios de viaje|travel accessories
accesorios de viajes|travel accessories
personalización de bolsos y pequeña marroquinería|bag and small leather goods personalisation
todo personalización|all personalisation
deportes y juegos|sports and games
bolsos y accesorios|bags and accessories
tops y camisas|tops and shirts
prendas de punto|knitwear
prêt-à-porter|ready-to-wear
rojo bermellón|vermillion red
azul marino|navy blue
azul claro|light blue
azul oscuro|dark blue
rosa claro|light pink
verde oscuro|dark green
marrón oscuro|dark brown
marrón claro|light brown
blanco roto|off-white
gris claro|light grey
gris oscuro|dark grey
amarillo claro|light yellow
color crudo|ecru
bolso|bag
bolsos|bags
bolsito|small bag
minibolso|mini bag
mini-bolso|mini bag
bolsa|bag
bolsas|bags
bolsillo|pocket
bolsillos|pockets
camiseta|T-shirt
camisetas|T-shirts
camisa|shirt
camisas|shirts
chaqueta|jacket
chaquetas|jackets
cazadora|jacket
cazadoras|jackets
abrigo|coat
abrigos|coats
chaquetón|coat
sobrecamisa|overshirt
pantalón|trousers
pantalones|trousers
vaqueros|jeans
vaquera|denim
vaquero|denim
jersey|sweater
jerséis|sweaters
sudadera|sweatshirt
sudaderas|sweatshirts
rebeca|cardigan
cárdigan|cardigan
chaleco|vest
vestido|dress
vestidos|dresses
minivestido|mini dress
falda|skirt
faldas|skirts
minifalda|mini skirt
mono|jumpsuit
bodi|bodysuit
blusa|blouse
traje|suit
bañador|swimsuit
pijama|pyjamas
sujetador|bra
braguita|briefs
braguitas|briefs
capa|cape
poncho|poncho
gabardina|gabardine
cinturón|belt
cinturones|belts
correa|strap
correas|straps
cartera|wallet
carteras|wallets
monedero|coin purse
tarjetero|cardholder
tarjeteros|cardholders
llavero|keyring
llaveros|keyrings
mochila|backpack
mochilas|backpacks
riñonera|belt bag
bandolera|shoulder strap
neceser|toiletry bag
estuche|case
funda|case
joyero|jewellery box
maleta|suitcase
maletas|luggage
baúl|trunk
baúles|trunks
cofre|case
cofres|cases
gafas|glasses
gorra|cap
gorras|caps
gorro|hat
gorros|hats
sombrero|hat
sombreros|hats
bufanda|scarf
bufandas|scarves
pañuelo|scarf
pañuelos|scarves
chal|shawl
corbata|tie
guantes|gloves
calcetines|socks
zapatos|shoes
zapato|shoe
zapatillas|sneakers
zapatilla|sneaker
mocasines|loafers
mocasín|loafer
botas|boots
bota|boot
botines|ankle boots
botín|ankle boot
sandalias|sandals
sandalia|sandal
bailarinas|ballet flats
bailarina|ballet flat
zueco|clog
zuecos|clogs
alpargatas|espadrilles
chanclas|flip-flops
cordones|laces
cordón|drawstring
tacón|heel
hebilla|buckle
hebillas|buckles
anillo|ring
anillos|rings
collar|necklace
collares|necklaces
pulsera|bracelet
pulseras|bracelets
brazalete|bangle
brazaletes|bangles
pendientes|earrings
pendiente|earring
colgante|pendant
colgantes|pendants
broche|brooch
reloj|watch
relojes|watches
cadena|chain
cadenas|chains
joyería|jewellery
joyas|jewellery
diadema|headband
pasador|hair clip
peine|comb
laca|lacquer
oro|gold
plata|silver
diamantes|diamonds
diamante|diamond
nácar|mother-of-pearl
ónix|onyx
cristal|crystal
cristales|crystals
perlas|pearls
perla|pearl
pavé|pavé
piel|leather
ternera|calfskin
cordero|lambskin
oveja|sheep
cabra|goat
napa|nappa
ante|suede
algodón|cotton
seda|silk
lana|wool
cachemir|cashmere
lino|linen
lona|canvas
rafia|raffia
pana|corduroy
satén|satin
popelín|poplin
popelina|poplin
felpa|terry cloth
plumón|down
plumas|feathers
pelo|fur
tejido|fabric
tejidos|fabrics
tela|fabric
encaje|lace
croché|crochet
ganchillo|crochet
poliamida|polyamide
poliéster|polyester
viscosa|viscose
elastano|elastane
charol|patent leather
punto|knit
acanalado|ribbed
acanalada|ribbed
acolchado|padded
acolchada|padded
acolchados|padded
acolchadas|padded
ajustado|fitted
ajustada|fitted
ajustados|fitted
ajustadas|fitted
corto|short
corta|short
cortos|short
cortas|short
largo|long
larga|long
largos|long
largas|long
pequeño|small
pequeña|small
pequeños|small
pequeñas|small
mediano|medium
mediana|medium
medianos|medium
medianas|medium
grande|large
grandes|large
extragrande|extra-large
extragrandes|extra-large
estampado|printed
estampada|printed
estampados|printed
estampadas|printed
bordado|embroidered
bordada|embroidered
bordados|embroidered
bordadas|embroidered
trenzado|braided
trenzada|braided
trenzados|braided
trenzadas|braided
grabado|engraved
grabada|engraved
grabados|engraved
grabadas|engraved
graneada|grained
graneado|grained
clásica|classic
clásico|classic
clásicos|classics
técnico|technical
técnica|technical
técnicos|technical
técnicas|technical
deportiva|sporty
deportivo|sporty
deportivas|sporty
deportivos|sporty
ligero|lightweight
ligera|lightweight
ligeros|lightweight
ligeras|lightweight
suave|soft
suaves|soft
brillante|shiny
brillantes|shiny
cepillada|brushed
cepillado|brushed
elástico|stretch
elástica|stretch
elásticos|stretch
elásticas|stretch
plisado|pleated
plisada|pleated
plisados|pleated
plisadas|pleated
fruncido|gathered
fruncida|gathered
asimétrico|asymmetric
asimétrica|asymmetric
recto|straight
recta|straight
rectos|straight
rectas|straight
ancho|wide
ancha|wide
anchos|wide
anchas|wide
estrecho|narrow
estrecha|narrow
fino|fine
fina|fine
finos|fine
finas|fine
fina|fine
redondo|round
redonda|round
cuadrado|square
cuadrada|square
redondeado|rounded
redondeada|rounded
rectangular|rectangular
ovalado|oval
ovalada|oval
alto|high
alta|high
bajo|low
baja|low
plano|flat
plana|flat
planos|flat
planas|flat
destalonado|slingback
destalonada|slingback
abierto|open
abierta|open
cerrado|closed
cerrada|closed
reversible|reversible
utilitario|utility
utilitaria|utility
universitaria|varsity
cruzada|crossbody
cruzado|crossbody
compacta|compact
compacto|compact
alargado|elongated
alargada|elongated
plegada|folded
plegado|folded
desm ont able|detachable
extraíble|removable
ajustable|adjustable
regulable|adjustable
personalizable|customisable
automático|automatic
automática|automatic
esmaltado|enamelled
esmaltada|enamelled
metalizado|metallic
metalizada|metallic
iridiscente|iridescent
mate|matte
multicolor|multicolour
negro|black
negra|black
negros|black
negras|black
blanco|white
blanca|white
blancos|white
blancas|white
marrón|brown
azul|blue
rojo|red
roja|red
verde|green
amarillo|yellow
amarilla|yellow
rosa|pink
gris|grey
naranja|orange
morado|purple
morada|purple
burdeos|burgundy
dorado|gold-tone
dorada|gold-tone
plateado|silver-tone
plateada|silver-tone
crudo|ecru
crema|cream
violeta|violet
oscuro|dark
oscura|dark
claro|light
clara|light
caramelo|caramel
chocolate|chocolate
caqui|khaki
arena|sand
cognac|cognac
beis|beige
beige|beige
natural|natural
azules|blue
rosas|roses
novedades|new arrivals
colección|collection
colecciones|collections
accesorios|accessories
mujer|women
hombre|men
niña|girl
niño|boy
bebé|baby
regalos|gifts
selección|selection
decoración|decoration
personalización|personalisation
edición|edition
viaje|travel
viajes|travel
ciudad|city
libro|book
libros|books
cuaderno|notebook
cuadernos|notebooks
agenda|diary
recambio|refill
recambios|refills
lápiz|pencil
lápices|pencils
sacapuntas|pencil sharpener
papelería|stationery
muebles|furniture
mesa|table
silla|chair
lámpara|lamp
cojín|cushion
manta|blanket
bandeja|tray
plato|plate
platos|plates
taza|cup
tazas|cups
platillos|saucers
vaso|glass
vasos|glasses
copa|glass
copas|glasses
jarrón|vase
jarrones|vases
mantel|tablecloth
individual|individual
figura|figurine
dado|die
dados|dice
juegos|games
juego|game
deportes|sports
hogar|home
mascotas|pets
perro|dog
perros|dogs
gato|cat
caja|box
perfume|perfume
perfumes|perfumes
fragancia|fragrance
vela|candle
velas|candles
labios|lips
ojos|eyes
pinceles|brushes
pincel|brush
barra|stick
labial|lipstick
bálsamo|balm
colorete|blush
hidratante|moisturising
limpiador|cleanser
facial|facial
rostro|face
belleza|beauty
maquillaje|makeup
volumen|volume
fotografías|photographs
catálogo|catalogue
mano|hand
hombro|shoulder
asa|handle
asas|handles
cierre|fastening
cremallera|zip
botón|button
botones|buttons
cuello|neck
manga|sleeve
mangas|sleeves
tirantes|straps
forro|lining
puntera|toe
suela|sole
cintura|waist
talle|rise
corte|cut
ajuste|fit
dobladillo|hem
ribete|trim
ribetes|trims
volantes|ruffles
flecos|fringe
puntadas|stitches
costuras|seams
lentejuelas|sequins
tachuelas|studs
remaches|rivets
ojales|eyelets
nudo|knot
nudos|knots
parche|patch
parches|patches
aplique|appliqué
apliques|appliqués
calado|openwork
calada|openwork
relieve|relief
distintivo|signature
distintiva|signature
motivo|motif
motivos|motifs
detalle|detail
detalles|details
diseño|design
logotipo|logo
logotipos|logos
cuadros|checks
rayas|stripes
lunares|polka dots
flor|flower
flores|flowers
hoja|leaf
palma|palm
corazón|heart
estrellas|stars
estrella|star
letra|letter
letras|letters
eslabones|links
circular|circular
circulares|circular
geométrico|geometric
geométrica|geometric
tridimensional|three-dimensional
invertido|inverted
punzonado|punched
solitario|solitaire
talla|cut
unidad|single piece
unidades|pieces
pareja|pair
par|pair
doble|double
simple|single
sencilla|single
sencillo|simple
esencial|essential
superior|top
inferior|lower
frontal|front
interior|interior
exterior|exterior
protector|protective
protectora|protective
magnético|magnetic
magnética|magnetic
soporte|stand
globo|balloon
camisero|shirt-style
camisera|shirt-style
pescador|fisherman
primavera-verano|spring-summer
otoño-invierno|autumn-winter
verano|summer
invierno|winter
veraniego|summery
desfile|runway
estilo|style
efecto|effect
tipo|style
mezcla|blend
materiales|materials
capas|layers
collaboración|collaboration
colaboración|collaboration
dos|two
tres|three
todas|all
todos|all
todo|all
llaves|keys
tarjetas|cards
café|coffee
cocodrilo|crocodile
fieltro|felt
el|the
la|the
los|the
las|the
del|of the
de|in
en|in
con|with
sin|without
para|for
y|and'''
raw+='\n'+"eau de parfum|Eau de Parfum\neau de toilette|Eau de Toilette\nl'eau de muguet|L’Eau de Muguet\nfle ur de|Fleur de\naccesorios para el pelo|hair accessories\naccesorios para el hogar|home accessories\ntodos los|all\ntodas las|all\npiedras preciosas|gemstones\npríncipe de gales|Prince of Wales\ncuello barco|boat neck\ncuello de barco|boat neck\npendientes de botón|stud earrings\npendiente de botón|stud earring\npiel de nappa|nappa leather\npiel de napa|nappa leather\nlana de oveja|sheep’s wool\npiel napa de cordero|nappa lambskin\npiel napa de ternera|nappa calfskin\nforro de borreguillo|shearling lining\npiel de borrego|shearling\npiel de visón|mink fur\nestampado de serpiente|snake print\nestampado de leopardo|leopard print\ncierre a presión|snap fastening\ncapucha extraíble|detachable hood\na rayas|striped\nmalla|mesh\nsarga|twill\nborreguillo|shearling\ncortavientos|windbreaker\ngemelos|cufflinks\nhorquilla|hairpin\npajarita|bow tie\nfarol|lantern\nsombrerera|hat box\ntoalla|towel\namericana|blazer\namericanas|blazers\nmaletín|briefcase\nblusón|blouson\nchándal|tracksuit\nestola|stole\npasamontañas|balaclava\nlatón|brass\nvisón|mink\ntafetán|taffeta\ncrepé|crepe\nplexiglás|plexiglass\nmetacrilato|acrylic\nestrás|rhinestones\npedrería|rhinestone embellishment\nsillón|armchair\nsofá|sofa\nmedallón|medallion\nbolígrafo|pen\nmóvil|phone\nteléfono|phone\nportateléfono|phone holder\nportátil|laptop\npuños|cuffs\ntalón|heel\nmuñecas|dolls\npóster|poster\npóker|poker\nesquí|ski\npetanca|pétanque\nmonopatín|skateboard\narnés|harness\ntransportín|pet carrier\nfutbolín|table football\nfútbol|football\nratón|mouse\npitón|python\ncerámica|ceramic\ncartón|cardboard\njabón|soap\nmarcapáginas|bookmark\nbalancín|rocking chair\nvela|candle\ncapazo|basket bag\npasapañuelos|scarf ring\nmosquetón|carabiner\nplumífero|puffer jacket\ncabán|peacoat\nportabolígrafos|pen holder\nminilámpara|mini lamp\ncronógrafo|chronograph\nmáscara|mask\nbóxers|boxer shorts\nbóxer|boxer shorts\ncaftán|kaftan\ncuña|wedge\ncaña|shaft\ninserción|insert\naberturas|slits\nabertura|slit\nanagrama|anagram\ngráfico|graphic\ngráfica|graphic\ngráficos|graphics\nhíbrida|hybrid\nhíbrido|hybrid\nhíbridos|hybrid\ndesteñido|faded\ndesteñida|faded\nteñido|dyed\nteñida|dyed\nteñidos|dyed\ncurvilíneo|curved\nnáutico|nautical\nnáutica|nautical\nnáuticos|boat shoes\níndigo|indigo\nóptico|optical\núnico|unique\núnica|unique\nmúltiples|multiple\nsintético|synthetic\nsintética|synthetic\nmetálica|metallic\nmetálico|metallic\nreciclado|recycled\nreciclada|recycled\nacampanado|flared\nacampanada|flared\nacampanados|flared\nacampanadas|flared\ntejida|woven\ntejido a mano|handwoven\ncentelleante|sparkling\nenvolvente|wraparound\nintermedia|mid-layer\nnacarado|pearlescent\novaladas|oval\novalados|oval\nbicolor|two-tone\ntecnico|technical\nfrancesa|French\nlujo|luxury\npresentación|presentation\ncampaña|campaign\nversión|version\ndía|day\nartículos|items\nsalón|court\nmódulo|module\ntecnológicos|tech\nrápida|quick\nrápidos|quick\nlínea|line\nlíneas|lines\nicónica|iconic\nicónico|iconic\ntamaño|size\nguías|guides\ncónico|tapered\ntriángulo|triangle\npatrón|pattern\npresión|pressure\ndúo|duo\npirámide|pyramid\nsastrería|tailoring\ntulipán|tulip\nvicuña|vicuña\npaño|cloth\nbúfalo|buffalo\nvolcánica|volcanic\nópalo|opal\nmalaquita|malachite\npan|bread\ncolores|colours\ngatos|cats\npegatinas|stickers\nsellos|stamps\nruedas|wheels\nimprescindibles|essentials\nvestir|dressing\nobjetos|objects\npeso medio|midweight\nesmoquín|tuxedo\nbordes|edges\ngeométricas|geometric\nperforada|perforated\nperforado|perforated\nperforados|perforated\nvaporoso|flowing\nabullonadas|puff\nsilueta|silhouette\nmarino|navy\noblicuo|slanted\nintarsia|intarsia\nrombos|diamonds\nlistones|stripes\ntricotado|knitted\ncuero|leather\nsolapa|flap\nsolapas|lapels\nbotonadura|button fastening\ncorreas|straps\nengomado|rubberised\nengomada|rubberised\nsatinado|satin-finish\nsatinada|satin-finish\nadorno|embellishment\nadornos|embellishments\nbrillo|shine\npompones|pompoms\ntirador|pull\nasimetricos|asymmetric\nrígido|rigid\nrígida|rigid\nforrada|lined\nforrado|lined\ncrochet|crochet\nescote|neckline\npalabra de honor|strapless\nescote de pico|V-neckline\nescote redondo|round neckline\nhombros caídos|dropped shoulders\ncintura alta|high waist\ncintura baja|low waist\ncintura media|mid-rise\nmangas abullonadas|puff sleeves\npuño|cuff\nruedo|hem\nbajo|hem\nabombada|balloon\nabombado|balloon\ncapucha|hood\ncanalé|rib knit\npespuntes|topstitching\nmarcas|marks\nlavado|washed\nlavada|washed\njaponés|Japanese\njaponesa|Japanese\nsol|sun\ncremall eras|zips"
raw+='\n'+'raya diplomática|pinstripe\nraya diplomáticas|pinstripes\nacabado desgastado|distressed finish\ncuello de pico|V-neck\ncuello en pico|V-neck\nde playa|beach\nbotella de agua|water bottle\npara colorear|colouring\ncon acabado|with finish\na contraste|contrasting\nacabado|finish\ndesgastado|distressed\ndesgastada|distressed\nentallado|slim\nentallada|slim\ncoleteros|hair ties\ncoletero|hair tie\nagendas|diaries\namazonita|amazonite\nsodalita|sodalite\nbotella|bottle\nchampán|champagne\npernera|leg\npechera|bib\nalfombrilla|mat\ncapuchón|cap\nimpresión|print\nresistente|durable\naccesorio|accessory\nplisados|pleats\npunta|toe\nalargada|elongated\narco|arch\ntortuga|tortoise\npantera|panther\nhebillas|buckles\nflequillo|fringe\npicado|perforated\nperforaciones|perforations\ntransparente|transparent\ntranslúcido|translucent\ntranslúcida|translucent\npetróleo|petrol\nviolin|violin\nmarfil|ivory\nbeis|beige\ntabaco|tobacco\nhielo|ice\npizarra|slate\nlavanda|lavender\nmenta|mint\npistacho|pistachio\ncobre|copper\ngranate|maroon\noscuro|dark'
pairs=dict(line.split('|',1) for line in raw.splitlines() if '|' in line)
pat=re.compile(r'(?<!\w)('+ '|'.join(re.escape(x) for x in sorted(pairs,key=len,reverse=True))+r')(?!\w)',re.I)
def translate(s):
 s=html.unescape(s).strip()
 protected={}
 for term in ['Fleur du Désert','Heures d’Absence','Attrape-Rêves','Ombre Nomade','Rose des Vents','Les Sables Roses','Sur la route','Dans la peau','La Femme','La Prima','Le Rouge','L’Eau de Muguet','L\'Eau de Muguet','La Pausa','Aire Sutileza','Aire Anthesis','LV de Poche','Prada de Nuit']:
  if term.casefold() in s.casefold():
   key='ZZPROTECTED'+str(len(protected))+'ZZ'; protected[key]=term
   s=re.sub(re.escape(term),key,s,flags=re.I)
 s=pat.sub(lambda m:pairs[m.group().lower()],s)
 for key,value in protected.items(): s=s.replace(key,value)
 s=re.sub(r'\s+',' ',s).strip()
 # Natural retail-English material phrases, after the faithful terminology pass.
 for a,b in {
 'in calfskin soft':'in soft calfskin','in calfskin grained':'in grained calfskin',
 'in calfskin classic':'in classic calfskin','in nappa leather in lambskin':'in nappa lambskin',
 'in nappa leather in calfskin':'in nappa calfskin','leather Saffiano':'Saffiano leather',
 'leather patent':'patent leather','cotton stretch':'stretch cotton','silk stretch':'stretch silk',
 'fabric technical':'technical fabric','fabric soft':'soft fabric','in leather in nappa':'in nappa leather',
 'in knit in wool':'in wool knit','in knit in cotton':'in cotton knit',
 'in 2 cm':'2 cm','in 3 cm':'3 cm','in 4 cm':'4 cm',
 'set in ':'set of ','Set in ':'Set of ','blend of silk and wool':'silk and wool blend',
 'blend of wool and cashmere':'wool and cashmere blend',
 'blend of cashmere and wool':'cashmere and wool blend',
 'blend of viscose and wool':'viscose and wool blend',
 'mother-of-pearl pink':'pink mother-of-pearl', 'in in ':'in ', 'with with ':'with '}.items(): s=s.replace(a,b)
 s=re.sub(r'^(Jacket|Coat|Dress|Skirt|Trousers|Sweater|Shirt|Top|Cardigan|Bag|Backpack|Wallet|Belt|Scarf) (padded|pleated|embroidered|printed|reversible|short|long|small|medium|large|fitted|braided|technical|lightweight)\b',lambda m:m[2].capitalize()+' '+m[1].lower(),s,flags=re.I)
 return s[:1].upper()+s[1:] if s else s
stats={}
for f in root.glob('*.json'):
 if f.stem not in ['balenciaga','burberry','dg','farfetch','loewe','longchamp','lv','miumiu','prada','rhode']:continue
 data=json.loads(f.read_text());n=c=0
 for p in data:
  orig=p.get('nameOriginal',p['name']); p.setdefault('nameOriginal',orig)
  if p.get('nameEn'): out=p['nameEn'];method='official'
  elif f.stem=='dg':out=orig;method='source'
  else:out=translate(orig);method='terminology-translation' if out!=orig else 'source'
  if out!=p['name']:n+=1
  p['name']=out;p['nameTranslationMethod']=method
  col=p.get('color','')
  if col:
   p.setdefault('colorOriginal',col);out=translate(p['colorOriginal'])
   if out!=col:c+=1
   p['color']=out
 stats[f.stem]={'records':len(data),'titlesChanged':n,'colorsChanged':c}
 f.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
print(json.dumps(stats,indent=2))
