"""Builds assets/js/products.json.

Each line is a real product; each shade is a real shade name with an
approximate swatch colour. Run: python3 tools/build_catalogue.py
"""
import json, os

# (brand, product, type, finish, price tier, [(shade, hex), ...])
LINES = [
 # ---------------- Lips: lipstick ----------------
 ("Charlotte Tilbury","Matte Revolution Lipstick","Lipstick","Matte","$$$",[
   ("Pillow Talk","#C8857D"),("Walk of No Shame","#A84A4E"),("Red Carpet Red","#B0182A"),("Very Victoria","#9A6457"),("Supermodel","#B0505F"),("Amazing Grace","#D27C93")]),
 ("Charlotte Tilbury","K.I.S.S.I.N.G Lipstick","Lipstick","Satin","$$$",[
   ("Stoned Rose","#B5736D"),("Bitch Perfect","#C27C77"),("Velvet Underground","#8F4155")]),
 ("MAC","Matte Lipstick","Lipstick","Matte","$$",[
   ("Ruby Woo","#A31A2B"),("Velvet Teddy","#9C6656"),("Mehr","#B26470"),("Whirl","#8E5A55"),("Russian Red","#9E1426"),("Diva","#6C1F2A"),("Honeylove","#B88778"),("Taupe","#8C5A49"),("Lady Danger","#D0322B"),("Chili","#A23A2B")]),
 ("MAC","Amplified Lipstick","Lipstick","Satin","$$",[("Fast Play","#A06560"),("Vegas Volt","#E15A4E")]),
 ("MAC","Cremesheen Lipstick","Lipstick","Satin","$$",[("Creme in Your Coffee","#B98A80"),("Modesty","#A7786B")]),
 ("NARS","Powermatte Lipstick","Lipstick","Matte","$$$",[
   ("American Woman","#9C5F57"),("Dragon Girl","#B3192B"),("Get Up Stand Up","#8D2C44"),("Slow Ride","#A97064"),("Under My Thumb","#C1806F"),("Save the Queen","#6A2A35")]),
 ("NARS","Audacious Lipstick","Lipstick","Satin","$$$",[("Anna","#B36F72"),("Rita","#7E1F31")]),
 ("Dior","Rouge Dior","Lipstick","Satin","$$$",[
   ("999","#B4182A"),("100 Nude Look","#B58779"),("720 Icone","#9B4A44"),("525 Chérie","#C66A82"),("080 Red Smile","#C92A38"),("772 Classic","#8C4A47")]),
 ("YSL Beauty","Rouge Pur Couture","Lipstick","Satin","$$$",[("1966 Rouge Libre","#B82A2E"),("RM Rouge Muse","#C1272D"),("Nu Muse","#B9857A")]),
 ("YSL Beauty","The Slim Matte Lipstick","Lipstick","Matte","$$$",[("1966 Rouge Libre","#A52A2E"),("Nude Muse","#A97364"),("Fuchsia Excentrique","#B73671")]),
 ("Fenty Beauty","Icon Semi-Matte Lipstick","Lipstick","Satin","$$",[("The MVP","#B4262F"),("Grand Rose","#B4657A"),("Mother Nature","#9B6252")]),
 ("Fenty Beauty","Stunna Lip Paint","Liquid lipstick","Matte","$$",[("Uncensored","#B5142B"),("Unveil","#A16F60"),("Uncuffed","#B25A57"),("Unlocked","#C85C6A"),("Unattached","#6E2A34")]),
 ("Rare Beauty","Kind Words Matte Lipstick","Lipstick","Matte","$$",[("Talented","#A26A5E"),("Brave","#B57D73"),("Wise","#8E5A55"),("Strong","#A72432"),("Devoted","#9A5357")]),
 ("Rare Beauty","Lip Soufflé Matte Cream Lipstick","Liquid lipstick","Matte","$$",[("Inspire","#AE4B56"),("Transform","#9C6F65"),("Courage","#C27A74"),("Brave","#C2264F")]),
 ("Huda Beauty","Power Bullet Matte Lipstick","Lipstick","Matte","$$",[("Wedding Day","#A86F64"),("Pool Party","#AF4555"),("Promotion Day","#A41E2C")]),
 ("Huda Beauty","Liquid Matte Lipstick","Liquid lipstick","Matte","$$",[("Bombshell","#B28075"),("Trophy Wife","#9A5856"),("Icon","#BD7E78")]),
 ("Pat McGrath Labs","MatteTrance Lipstick","Lipstick","Matte","$$$",[("Elson","#B1172A"),("Christy","#B97168"),("Obsessed","#BF2245"),("Flesh 3","#B07462")]),
 ("Too Faced","Lady Bold Lipstick","Lipstick","Satin","$$",[("Power Move","#B3202E"),("Brave & Bold","#A9706A")]),
 ("Tom Ford","Lip Color","Lipstick","Satin","$$$",[("Cherry Lush","#B21E36"),("Pink Dusk","#BC8580"),("Ruby Rush","#9E1E2C"),("Blush Nude","#C68E85")]),
 ("Glossier","Generation G","Lipstick","Sheer","$$",[("Jam","#8D3A47"),("Leo","#B66E6A"),("Cake","#BF8D82"),("Zip","#C02F35")]),
 ("Clinique","Almost Lipstick","Lipstick","Sheer","$$",[("Black Honey","#6B2A3A")]),
 ("Maybelline","SuperStay Matte Ink","Liquid lipstick","Matte","$",[("Lover","#9C5F5F"),("Seductress","#B88075"),("Pioneer","#A91F30"),("Ruler","#8E5B50"),("Romantic","#B76473"),("Dreamer","#B5777B")]),
 ("Maybelline","Color Sensational Lipstick","Lipstick","Satin","$",[("Touch of Spice","#9E6A5C"),("Red Revival","#B3242D")]),
 ("L'Oréal Paris","Colour Riche Lipstick","Lipstick","Satin","$",[("Fairest Nude","#BE8B7E"),("Blushing Berry","#94375A"),("British Red","#A51F2C")]),
 ("NYX Professional Makeup","Soft Matte Lip Cream","Liquid lipstick","Matte","$",[("Stockholm","#B07C74"),("Abu Dhabi","#A96D6C"),("Istanbul","#A77163"),("Amsterdam","#B73C3A"),("Cannes","#B8687B")]),
 ("e.l.f. Cosmetics","O Face Satin Lipstick","Lipstick","Satin","$",[("Nude Mood","#A97566"),("Dirty Talk","#A35C5C"),("Lust","#A21E2D")]),
 ("Milani","Color Statement Lipstick","Lipstick","Satin","$",[("Matte Naked","#A16C5E"),("Best Red","#B21F2F")]),
 ("Revlon","Super Lustrous Lipstick","Lipstick","Satin","$",[("Pink in the Afternoon","#C6687F"),("Certainly Red","#B32733"),("Rum Raisin","#7E3A42"),("Blushed","#B37D7A")]),
 ("Kylie Cosmetics","Matte Liquid Lipstick","Liquid lipstick","Matte","$$",[("Candy K","#B48275"),("Koko K","#9E6457"),("Mary Jo K","#B01E2E")]),
 ("Merit","Signature Lip Lightweight Lipstick","Lipstick","Satin","$$",[("Cabernet","#6E2533"),("Millennial","#B07B70"),("Fig","#8A4F55")]),
 ("Lancôme","L'Absolu Rouge Drama Matte","Lipstick","Matte","$$$",[("505 Attrape-Cœur","#A54451"),("274 French Tea","#9B6250")]),
 ("Armani Beauty","Lip Power","Lipstick","Satin","$$$",[("400 Four Hundred","#A62230"),("102 Sandy","#B0806E")]),
 ("Hourglass","Unlocked Satin Crème Lipstick","Lipstick","Satin","$$$",[("Red 0","#AE1F30"),("Ember 316","#A0614F")]),
 ("Bobbi Brown","Luxe Lipstick","Lipstick","Satin","$$$",[("Parisian Red","#A7222C"),("Neutral Rose","#B57E77")]),
 ("Makeup by Mario","Ultra Suede Lipstick","Lipstick","Matte","$$",[("Iconic","#AC756A"),("Snatched","#9C5E58")]),
 ("Rhode","Peptide Lip Shape","Lip liner","Satin","$$",[("Ribbon","#B2817A"),("Espresso","#6F4639")]),
 # ---------------- Lips: gloss / balm / tint ----------------
 ("Fenty Beauty","Gloss Bomb Universal Lip Luminizer","Lip gloss","Gloss","$$",[("Fenty Glow","#C08A84"),("Fu$$y","#D57E96"),("Hot Chocolit","#7F4B3D"),("Glass Slipper","#E8DCD6"),("Cheeky","#CB6D79")]),
 ("Dior","Addict Lip Glow","Lip balm","Sheer","$$$",[("001 Pink","#E77BA0"),("012 Rosewood","#B0625F"),("004 Coral","#EE7C6C"),("038 Rose Nude","#C88C88")]),
 ("Dior","Addict Lip Maximizer","Lip gloss","Gloss","$$$",[("001 Pink","#EFA3B8"),("012 Rosewood","#B2626A")]),
 ("Rare Beauty","Soft Pinch Tinted Lip Oil","Lip oil","Gloss","$$",[("Happy","#DF8A97"),("Serenity","#C17B6E"),("Hope","#B6555E")]),
 ("Rhode","Peptide Lip Tint","Lip tint","Gloss","$$",[("Raspberry Jelly","#B4405A"),("Toast","#B07E6A"),("Espresso","#7A4A3E"),("Ribbon","#D4999A")]),
 ("Summer Fridays","Lip Butter Balm","Lip balm","Sheer","$$",[("Pink Sugar","#E3A0A6"),("Brown Sugar","#B88370"),("Vanilla Beige","#D9B9A5"),("Poppy","#D6585B")]),
 ("Glossier","Balm Dotcom","Lip balm","Sheer","$",[("Cherry","#B92E3E"),("Rose","#D98C94"),("Mango","#EE9A64")]),
 ("Clinique","Black Honey Almost Lipstick Gloss","Lip gloss","Gloss","$$",[("Black Honey","#7A3241")]),
 ("Tower 28","ShineOn Lip Jelly","Lip gloss","Gloss","$",[("Chill","#E3AFA7"),("Guava","#E77A8C"),("Lychee","#F1C8CB")]),
 ("Laneige","Lip Glowy Balm","Lip balm","Sheer","$$",[("Berry","#D66E8A"),("Grapefruit","#F08A7D"),("Peach","#F2A88E")]),
 ("Maybelline","Lifter Gloss","Lip gloss","Gloss","$",[("Ice","#E5CDC6"),("Moon","#D5A49A"),("Taffy","#C9837C"),("Silk","#D7A39B")]),
 ("NYX Professional Makeup","Butter Gloss","Lip gloss","Gloss","$",[("Crème Brûlée","#C7967E"),("Tiramisu","#A16F5C"),("Madeleine","#C88B86")]),
 ("e.l.f. Cosmetics","Glow Reviver Lip Oil","Lip oil","Gloss","$",[("Pink Quartz","#E6A3B4"),("Red Delicious","#BB3A47")]),
 ("Benefit","Benetint","Lip tint","Sheer","$$",[("Rose","#C2283E")]),
 ("Peripera","Ink Mood Glowy Tint","Lip tint","Gloss","$",[("Rosy Mood","#C25067"),("Cherry Mood","#C82A3E")]),
 # ---------------- Lips: liner ----------------
 ("MAC","Lip Pencil","Lip liner","Matte","$$",[("Spice","#9A6151"),("Whirl","#8A5752"),("Cherry","#A42638"),("Soar","#A8616C")]),
 ("Charlotte Tilbury","Lip Cheat","Lip liner","Matte","$$",[("Pillow Talk","#BF7D74"),("Iconic Nude","#A76E62")]),
 ("NYX Professional Makeup","Slim Lip Pencil","Lip liner","Matte","$",[("Espresso","#6E4337"),("Nude Pink","#BD827C"),("Hot Red","#B0242E")]),
 ("Fenty Beauty","Trace'd Out Lip Liner","Lip liner","Matte","$$",[("Pumpkin Spice","#9A5944"),("Cocoa Crush","#6A3D33")]),
 # ---------------- Cheeks: blush ----------------
 ("Rare Beauty","Soft Pinch Liquid Blush","Blush","Dewy","$$",[("Hope","#C8857A"),("Joy","#E07A84"),("Grace","#B2565E"),("Bliss","#E79478"),("Believe","#C53F67"),("Happy","#E98E83"),("Encourage","#C78D7E")]),
 ("NARS","Blush","Blush","Shimmer","$$$",[("Orgasm","#E39C8C"),("Deep Throat","#E7A3A3"),("Dolce Vita","#B97773"),("Sex Appeal","#DBA08F"),("Taj Mahal","#DD7D4E")]),
 ("Charlotte Tilbury","Cheek to Chic","Blush","Satin","$$$",[("Pillow Talk","#D89A93"),("Love Glow","#E4949A"),("First Love","#E9A9A1")]),
 ("Charlotte Tilbury","Beauty Light Wand","Highlighting blush","Dewy","$$$",[("Pillow Talk","#D79387"),("Peachgasm","#EBAA88")]),
 ("Benefit","Box o' Powder Blush","Blush","Matte","$$",[("Dandelion","#E9B1B6"),("Hervana","#DA8F8E"),("Coralista","#ED8C7A")]),
 ("Glossier","Cloud Paint","Blush","Dewy","$$",[("Puff","#EE9AA8"),("Dusk","#C5867D"),("Beam","#F28E7E"),("Storm","#9E5D5C"),("Haze","#B35F7B")]),
 ("Fenty Beauty","Cheeks Out Freestyle Cream Blush","Blush","Satin","$$",[("Strawberry Drip","#D86A7A"),("Petal Poppin","#D98C8F"),("Cool Berry","#A84661")]),
 ("Dior","Backstage Rosy Glow Blush","Blush","Satin","$$$",[("001 Pink","#F08FAF"),("004 Coral","#F48D7E"),("012 Rosewood","#C1727A")]),
 ("Milani","Baked Blush","Blush","Shimmer","$",[("Luminoso","#E19980"),("Dolce Pink","#DF8F98")]),
 ("e.l.f. Cosmetics","Camo Liquid Blush","Blush","Matte","$",[("Pinkie Promise","#E68F9B"),("Comin' in Coral","#F08876"),("Suave Mauve","#B47C80")]),
 ("Tower 28","BeachPlease Lip + Cheek","Blush","Dewy","$",[("Happy Hour","#E78277"),("Magic Hour","#E99C8C"),("Power Hour","#C26073")]),
 ("Patrick Ta","Major Headlines Double-Take Crème & Powder Blush","Blush","Satin","$$$",[("She's Blushing","#D9898A"),("Not Too Much","#C5867B")]),
 ("Makeup by Mario","Soft Pop Plumping Blush Veil","Blush","Satin","$$",[("Dusty Rose","#C28686"),("Perfect Peach","#EDA389")]),
 ("Clinique","Cheek Pop","Blush","Satin","$$",[("Ginger Pop","#E08765"),("Pink Pop","#EA90A6"),("Plum Pop","#AF5874")]),
 ("Maybelline","Fit Me Blush","Blush","Matte","$",[("Rose","#C77D84"),("Peach","#EC9E85")]),
 ("Kosas","Color & Light Crème Blush","Blush","Satin","$$",[("Papaya","#E78A6C"),("Tropic Coral","#E2756F")]),
 ("Hourglass","Ambient Lighting Blush","Blush","Shimmer","$$$",[("Mood Exposure","#D98C88"),("Diffused Heat","#E2877A")]),
 ("Saie","Dew Blush","Blush","Dewy","$$",[("Spicy","#C46755"),("Rosy","#E393A0")]),
 ("Rhode","Pocket Blush","Blush","Dewy","$$",[("Piggy","#E79AA5"),("Toasted Teddy","#B4786C"),("Juice Box","#C6496B")]),
 ("Hermès","Rose Hermès Silky Blush","Blush","Satin","$$$",[("Rose Pommette","#D98B92"),("Rose Tan","#C88972")]),
 # ---------------- Cheeks: bronzer / contour ----------------
 ("Fenty Beauty","Sun Stalk'r Instant Warmth Bronzer","Bronzer","Matte","$$",[("Private Island","#B88466"),("Shady Biz","#8F6046"),("Caramel Cutie","#A77559"),("Coco Naughty","#6E4634")]),
 ("Fenty Beauty","Match Stix Contour Skinstick","Contour","Matte","$$",[("Amber","#9C6B52"),("Truffle","#7A513F"),("Mocha","#6A4333")]),
 ("Benefit","Hoola Matte Bronzer","Bronzer","Matte","$$",[("Hoola","#A8775A"),("Hoola Lite","#BE916F"),("Hoola Caramel","#94644A"),("Hoola Toasted","#7B513B")]),
 ("NARS","Laguna Bronzer","Bronzer","Matte","$$$",[("Laguna 02","#A87157"),("Laguna 04","#8C5A44")]),
 ("Charlotte Tilbury","Airbrush Bronzer","Bronzer","Matte","$$$",[("Fair","#C29878"),("Medium","#A8795A"),("Tan","#8E6146")]),
 ("Charlotte Tilbury","Hollywood Contour Wand","Contour","Satin","$$$",[("Fair/Medium","#9F7660"),("Medium/Dark","#7C5644")]),
 ("Physicians Formula","Butter Bronzer","Bronzer","Shimmer","$",[("Light","#BF9171"),("Bronzer","#A97A58"),("Deep","#86593F")]),
 ("Too Faced","Chocolate Soleil Bronzer","Bronzer","Matte","$$",[("Medium/Deep","#8C5E45"),("Milk Chocolate","#A57556")]),
 ("Rare Beauty","Warm Wishes Effortless Bronzer Stick","Bronzer","Satin","$$",[("Happy Sol","#B28466"),("Sunny Side Up","#9F7052"),("Power Booster","#7E543E")]),
 ("Huda Beauty","Tantour Contour & Bronzer Cream","Contour","Matte","$$",[("Light","#A9826A"),("Medium","#8D6551"),("Tan","#77513F")]),
 ("e.l.f. Cosmetics","Putty Bronzer","Bronzer","Satin","$",[("Tan Lines","#B07F5E"),("Bronzed","#91623F")]),
 ("Makeup by Mario","SoftSculpt Shaping Stick","Contour","Matte","$$",[("Light","#A6806A"),("Medium","#8A644F"),("Deep","#664535")]),
 ("Westman Atelier","Face Trace Contour Stick","Contour","Matte","$$$",[("Biscuit","#A27A60"),("Truffle","#7C5843")]),
 ("Kosas","Sun Show Moisturizing Baked Bronzer","Bronzer","Satin","$$",[("Golden Hour","#B5845F"),("Dusk","#946247")]),
 ("Maybelline","Fit Me Bronzer","Bronzer","Matte","$",[("Light Bronze","#B98B6B"),("Medium Bronze","#9F7253")]),
 # ---------------- Eyes ----------------
 ("MAC","Eyeshadow","Eyeshadow","Matte","$$",[("Soba","#B38A6A"),("Wedge","#94735F"),("Embark","#5B3E33"),("Brule","#D8B7A0"),("Swiss Chocolate","#7A5340"),("Cranberry","#8A3A3E"),("Carbon","#26211F"),("Satin Taupe","#7E6A62")]),
 ("Huda Beauty","Nude Obsessions Palette","Eyeshadow","Matte","$$",[("Bare","#C4A089"),("Beige","#A98670"),("Fawn","#8C6957")]),
 ("Natasha Denona","Glam Palette","Eyeshadow","Matte","$$$",[("Bronze","#9A6B48"),("Champagne","#D8B38A")]),
 ("Charlotte Tilbury","Luxury Palette","Eyeshadow","Shimmer","$$$",[("Pillow Talk","#C49287"),("Bella Sofia","#A36E55"),("The Bella Sofia Shimmer","#C9906A")]),
 ("Stila","Glitter & Glow Liquid Eye Shadow","Eyeshadow","Shimmer","$$",[("Kitten Karma","#C9A48C"),("Rose Gold Retro","#C68F7E"),("Bronzed Bell","#A66F4C")]),
 ("Danessa Myricks Beauty","Colorfix","Eyeshadow","Matte","$$",[("Soft Lilac","#B7A2C6"),("Matcha","#9AA56A"),("Ocean","#3C6E91")]),
 ("Glossier","Lidstar","Eyeshadow","Shimmer","$$",[("Fawn","#B38B6F"),("Moonflower","#C2ADC7"),("Cub","#8F6A52"),("Cinder","#5F5A57")]),
 ("Kaja","Beauty Bento Eyeshadow Trio","Eyeshadow","Satin","$",[("Matcha Latte","#8F9C6C")]),
 ("ColourPop","Super Shock Shadow","Eyeshadow","Shimmer","$",[("Weekend","#D1A07C"),("Nillionaire","#BC9B83"),("Twerk","#87745B")]),
 ("Urban Decay","Naked3 Palette","Eyeshadow","Shimmer","$$$",[("Burnout","#C79286"),("Dust","#B88E87"),("Darkside","#5E4040"),("Limit","#C9A097")]),
 ("Urban Decay","24/7 Glide-On Eye Pencil","Eyeliner","Matte","$$",[("Perversion","#1E1B1C"),("Whiskey","#6A4835"),("Electric","#2D6FB3")]),
 ("Stila","Stay All Day Waterproof Liquid Eye Liner","Eyeliner","Matte","$$",[("Intense Black","#141213"),("Dark Brown","#3E2B22")]),
 ("NYX Professional Makeup","Epic Ink Liner","Eyeliner","Matte","$",[("Black","#131112"),("Brown","#4A3226")]),
 ("Maybelline","Tattoo Studio Gel Pencil","Eyeliner","Matte","$",[("Deep Onyx","#1A1718"),("Bold Brown","#4C3326"),("Striking Navy","#232E58"),("Sapphire","#2C4B8C")]),
 ("e.l.f. Cosmetics","No Budge Shadow Stick","Eyeshadow","Shimmer","$",[("Rose Gold","#C69286"),("Bronzed","#A06F4C"),("Champagne","#DCC1A0")]),
 ("Lancôme","Ombre Hypnôse Stylo","Eyeshadow","Shimmer","$$",[("Taupe Quartz","#8C7A70"),("Bronze Marbre","#A07350")]),
 # ---------------- Nails ----------------
 ("Essie","Nail Polish","Nail polish","Gloss","$",[("Ballet Slippers","#F3D6D8"),("Mademoiselle","#F1C7C3"),("Bordeaux","#5B1B2A"),("Wicked","#4A1B26"),("Lilacism","#C8B6D6"),("Mint Candy Apple","#A9DCCB"),("Fiji","#F7C6CE"),("Really Red","#C21E2E"),("Mojito Madness","#A7C99C"),("Bikini So Teeny","#7C94C9"),("Licorice","#161415"),("Blanc","#F6F4F1"),("Cocktail Bling","#9FA6B4"),("Wrapped in Luxury","#6F4A3F")]),
 ("OPI","Nail Lacquer","Nail polish","Gloss","$",[("Bubble Bath","#F2D0CC"),("Big Apple Red","#BD1F2F"),("Malaga Wine","#6A1E2E"),("Lincoln Park After Dark","#2E1A2A"),("Funny Bunny","#F4F0E9"),("Cajun Shrimp","#E2574B"),("Dulce de Leche","#C79C88"),("Alpine Snow","#FAF8F5"),("Got the Blues for Red","#9E1C2C"),("Gelato on My Mind","#C9A9D2"),("I'm Not Really a Waitress","#A1182D"),("Suzi Shops & Island Hops","#E07C77"),("Tickle My France-y","#E3BFB0"),("Hawaiian Orchid","#C55FA4")]),
 ("Chanel","Le Vernis","Nail polish","Gloss","$$$",[("Rouge Noir","#3E1018"),("Ballerina","#EAC7C1"),("Pirate","#A21C2C"),("Organdi","#F1D4CB")]),
 ("Dior","Dior Vernis","Nail polish","Gloss","$$$",[("999","#B5192A"),("Rose Montaigne","#D7A5A2")]),
 ("Sally Hansen","Miracle Gel","Nail polish","Gloss","$",[("Rhapsody Red","#B3202E"),("Pinky Promise","#E8B6BC"),("Greyfitti","#7F7C7A"),("Get Mauve On","#9A7076")]),
 ("Olive & June","Nail Polish","Nail polish","Gloss","$",[("Cherry Picked","#9E1E2E"),("Mint Leaf","#AFD3BC"),("Vanilla Latte","#E5D2C2"),("Coastal Blue","#7FA6C8")]),
 ("Zoya","Nail Polish","Nail polish","Gloss","$",[("Pinky","#EBA6B5"),("Sage","#9DAA8C"),("Tomoko","#B9B0CC")]),
 # ---------------- Base: foundation / concealer / skin tint ----------------
 ("Fenty Beauty","Pro Filt'r Soft Matte Foundation","Foundation","Matte","$$",[("110","#F1D2BA"),("150","#E7BE9C"),("190","#DDAA86"),("230","#D29E78"),("290","#BF8A61"),("330","#A3714E"),("385","#875A3C"),("430","#6E4630"),("470","#4F3225"),("498","#3A251C")]),
 ("Estée Lauder","Double Wear Stay-in-Place Foundation","Foundation","Matte","$$$",[("1W1 Bone","#EFD3B9"),("2C0 Cool Vanilla","#E8C4A6"),("3W1 Tawny","#D5A781"),("4W1 Honey Bronze","#C28F68"),("5N1 Rich Ginger","#A6724F"),("7N1 Deep Amber","#6D4833")]),
 ("NARS","Light Reflecting Foundation","Foundation","Natural","$$$",[("Mont Blanc","#F0D6C1"),("Deauville","#E9C5A7"),("Barcelona","#D5A781"),("Macao","#B5845F"),("Manaus","#8E603F"),("Zambie","#5E3D2B")]),
 ("Armani Beauty","Luminous Silk Foundation","Foundation","Natural","$$$",[("2","#F1D7C1"),("5.5","#E2BC9C"),("7","#CE9F79"),("10","#A87451"),("13","#7A4F36")]),
 ("Dior","Forever Skin Glow Foundation","Foundation","Dewy","$$$",[("1N","#EDD0B7"),("3W","#DDB28C"),("5N","#BE8C66"),("7N","#8A5D41")]),
 ("Rare Beauty","Liquid Touch Weightless Foundation","Foundation","Natural","$$",[("130N","#EBCBB0"),("230W","#DDB08A"),("330W","#C59167"),("430W","#9D6A48"),("530N","#6B4733")]),
 ("Maybelline","Fit Me Matte + Poreless Foundation","Foundation","Matte","$",[("110 Porcelain","#F0D3BE"),("220 Natural Beige","#DDB28F"),("310 Sun Beige","#C69469"),("355 Pecan","#A17050"),("375 Java","#7D5239")]),
 ("L'Oréal Paris","True Match Super-Blendable Foundation","Foundation","Natural","$",[("N2 Classic Ivory","#EECFB6"),("W5 Golden Sand","#D7A983"),("C8 Cocoa","#8A5E43")]),
 ("Charlotte Tilbury","Airbrush Flawless Foundation","Foundation","Matte","$$$",[("2 Neutral","#EBCCB2"),("6 Neutral","#D2A77F"),("10 Neutral","#A87552"),("14 Neutral","#6F4A33")]),
 ("Glossier","Stretch Fluid Foundation","Foundation","Dewy","$$",[("G2","#ECCFB6"),("M5","#D5A985"),("D10","#875B3E")]),
 ("Nars","Radiant Creamy Concealer","Concealer","Natural","$$$",[("Chantilly","#F4DCC8"),("Vanilla","#EFD1B7"),("Custard","#E5C19D"),("Ginger","#D4A27A"),("Amande","#B98659"),("Cafe","#7F5539")]),
 ("Tarte","Shape Tape Concealer","Concealer","Matte","$$",[("12S Fair Sand","#EDD0B6"),("22B Light Beige","#E5C3A3"),("27S Light Sand","#DDB792"),("35S Medium Sand","#CDA07A"),("47S Tan Sand","#B0815C"),("55S Deep Sand","#8A5F42")]),
 ("Maybelline","Instant Age Rewind Concealer","Concealer","Natural","$",[("110 Fair","#F0D3BE"),("130 Medium","#DDB28C"),("145 Warm Olive","#C79C72"),("150 Neutralizer","#E7C8A6")]),
 ("Rare Beauty","Liquid Touch Brightening Concealer","Concealer","Natural","$$",[("130N","#EECDB3"),("250W","#D9AA82"),("350N","#B98762"),("470N","#7F5640")]),
 ("Kosas","Revealer Super Creamy Concealer","Concealer","Natural","$$",[("Tone 03 W","#E5C4A5"),("Tone 6.5 W","#C59368"),("Tone 9 N","#8C6044")]),
 ("ILIA","Super Serum Skin Tint SPF 40","Skin tint","Dewy","$$",[("Balos ST3","#E8C6A8"),("Paloma ST8","#C89B73"),("Matira ST13","#7D553C")]),
 ("Saie","Slip Tint","Skin tint","Dewy","$$",[("Light","#EBCDB4"),("Medium","#D3A884"),("Deep","#8F6447")]),
]

CATEGORY = {"Lipstick":"Lips","Liquid lipstick":"Lips","Lip gloss":"Lips","Lip balm":"Lips","Lip oil":"Lips","Lip tint":"Lips","Lip liner":"Lips",
  "Blush":"Cheeks","Highlighting blush":"Cheeks","Bronzer":"Cheeks","Contour":"Cheeks",
  "Eyeshadow":"Eyes","Eyeliner":"Eyes","Nail polish":"Nails","Foundation":"Base","Concealer":"Base","Skin tint":"Base"}

out=[]
for brand,product,typ,finish,price,shades in LINES:
    brand = "NARS" if brand=="Nars" else brand
    for shade,hexv in shades:
        out.append({"brand":brand,"product":product,"shade":shade,"type":typ,"category":CATEGORY[typ],"finish":finish,"price":price,"hex":hexv.upper()})
seen=set(); uniq=[]
for p in out:
    k=(p["brand"],p["product"],p["shade"])
    if k in seen: continue
    seen.add(k); uniq.append(p)
here=os.path.dirname(os.path.abspath(__file__))
json.dump(uniq,open(os.path.join(here,'..','assets','js','products.json'),'w'),indent=0,ensure_ascii=False)
from collections import Counter
print(len(uniq), Counter(p["category"] for p in uniq), len({p["brand"] for p in uniq}),"brands")
