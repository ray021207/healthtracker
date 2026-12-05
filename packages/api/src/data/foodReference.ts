// Reference portions and nutrition values, given to Claude as guidance when it writes a diet plan.
// It is not a menu: Claude can use any food that suits the patient.
// food | one serving | kcal | carbs g | fiber g | protein g | fat g (- = not listed)
export const FOOD_REFERENCE = `Bagel, plain (includes onion, poppy, sesame) | ¼ medium (1 oz) | 72 | 14 | 1 | 3 | -
Bread, naan, plain | 1 piece (approx 3 oz) | 262 | 45 | 2 | 9 | -
Bread, pita, white | 1 small (4 inch diameter; 1 oz) | 77 | 16 | 1 | 3 | -
Bread, white | 1 slice (1 oz) | 77 | 14 | 1 | 3 | -
Bread, whole-wheat | 1 slice (1 oz) | 81 | 14 | 2 | 4 | -
Corn bread prepared with 2% milk | 1 piece (approx 2 oz) | 198 | 33 | 1 | 4 | -
English muffin | 1 muffin | 127 | 26 | 3 | 5 | -
Hot dog or hamburger roll, plain | ½ roll (approx 1 oz) | 67 | 11 | 0 | 2 | -
Pancake, plain, prepared | 1 pancake (4 inches; approx 1 oz) | 74 | 14 | 1 | 2 | -
Taco shell, baked | 2 taco shells (5 inches; 1 oz) | 127 | 17 | 2 | 2 | -
Tortilla, corn | 1 tortilla (approx 1 oz) | 52 | 11 | 2 | 1 | -
Roll, plain | 1 small roll (1 oz) | 78 | 13 | 1 | 3 | -
Bran flakes | 1 cup | 130 | 34 | 7 | 4 | -
Granola cereal | ¼ cup | 149 | 16 | 3 | 5 | -
Grits, cooked | ½ cup | 91 | 19 | 1 | 2 | -
Oatmeal, cooked, quick and regular | ½ cup | 83 | 14 | 2 | 3 | -
Raisin bran | ½ cup | 95 | 23 | 4 | 2 | -
Shredded wheat | ½ cup | 86 | 20 | 3 | 3 | -
Barley, cooked | 1/3 cup | 64 | 15 | 2 | 1 | -
Bran, oat, dry | ¼ cup | 58 | 16 | 4 | 4 | -
Bran, wheat, dry | ½ cup | 63 | 19 | 12 | 5 | -
Buckwheat, roasted, cooked | ½ cup | 77 | 17 | 2 | 3 | -
Couscous, cooked | 1/3 cup | 59 | 12 | 1 | 2 | -
Millet, cooked | 1/3 cup | 69 | 14 | 1 | 2 | -
Noodles, egg, cooked | 1/3 cup | 74 | 13 | 1 | 2 | -
Pasta: macaroni, spaghetti, cooked | 1/3 cup | 74 | 14 | 1 | 3 | -
Quinoa, cooked | 1/3 cup | 74 | 13 | 2 | 3 | -
Rice, brown, cooked | 1/3 cup | 73 | 15 | 1 | 2 | -
Rice, white, cooked | 1/3 cup | 81 | 18 | 0 | 1 | -
Wild rice, cooked | ½ cup | 83 | 18 | 2 | 3 | -
Crackers, crispbread, rye | 2 pieces (approx ¾ oz) | 73 | 16 | 3 | 2 | -
Crackers, oyster | 20 crackers | 84 | 15 | 1 | 2 | -
Crackers, saltine-type | 6 crackers | 75 | 13 | 1 | 2 | -
Matzoh, plain | ¾ oz | 84 | 18 | 1 | 2 | -
Popcorn, air-popped, white | 3 cups | 92 | 19 | 4 | 3 | -
Rice cakes, brown rice, plain | 2 cakes | 70 | 15 | 1 | 1 | -
Tortilla chips, plain | 1 oz | 134 | 19 | 2 | 2 | -
Baked beans, canned, vegetarian | 1/3 cup | 80 | 18 | 4 | 4 | -
Beans, black, cooked | ½ cup | 114 | 20 | 8 | 8 | -
Beans, garbanzo, cooked | ½ cup | 134 | 22 | 6 | 7 | -
Beans, pinto, cooked | ½ cup | 122 | 22 | 8 | 8 | -
Lentils, cooked | ½ cup | 115 | 20 | 8 | 9 | -
Refried beans, canned, vegetarian | ½ cup | 100 | 16 | 6 | 6 | -
Apple, unpeeled, small | 1 small (approx 5 oz) | 77 | 21 | 4 | 0 | -
Banana | 1 extra small, less than 6 inches long (approx 3oz) | 72 | 19 | 2 | 1 | -
Blackberries | ¾ cup (approx 4 oz) | 46 | 10 | 6 | 2 | -
Blueberries | ¾ cup (approx 4 oz) | 63 | 16 | 3 | 1 | -
Cantaloupe | 1 cup diced (5½ oz) | 53 | 13 | 1 | 1 | -
Cherries, sweet, fresh | 12 (3½ oz) | 62 | 16 | 2 | 1 | -
Clementine | 1 fruit | 35 | 9 | 1 | 1 | -
Figs, fresh | 2 medium (3½ oz) | 74 | 19 | 3 | 1 | -
Grapes, red or green | 17 small (approx 3 oz) | 57 | 15 | 0 | 1 | -
Grapefruit, fresh | ½ large (approx 6 oz) | 53 | 13 | 2 | 1 | -
Guava | 2 fruit (approx 4 oz) | 75 | 16 | 6 | 3 | -
Honeydew melon | 1 cup diced (6 oz) | 61 | 15 | 1 | 1 | -
Kiwi fruit | ½ cup, sliced | 55 | 13 | 3 | 1 | -
Mango | ½ cup (approx 3 oz) | 50 | 12 | 1 | 1 | -
Orange | 1 large (6½ oz) | 86 | 22 | 4 | 2 | -
Papaya | 1 cup (approx 5 oz) | 62 | 16 | 3 | 1 | -
Peach, fresh | 1 medium (approx 5 oz) | 58 | 14 | 2 | 1 | -
Pear, fresh | ½ large (4 oz) | 66 | 18 | 4 | 0 | -
Pineapple, fresh | ¾ cup | 62 | 16 | 2 | 1 | -
Plantain, raw | ½ cup (2½ oz) | 90 | 24 | 2 | 1 | -
Plums, fresh | 2 small (approx 5 oz) | 61 | 15 | 2 | 1 | -
Pomegranate seeds (arils) | ½ cup | 72 | 16 | 4 | 1 | -
Raspberries | 1 cup (4 oz) | 64 | 15 | 8 | 1 | -
Strawberries | 1¼ cups whole berries (6 oz) | 58 | 14 | 4 | 1 | -
Tangerine | 1 large (4 oz) | 64 | 16 | 2 | 1 | -
Watermelon | 1¼ cups diced (7 oz) | 57 | 14 | 1 | 1 | -
Apple juice, unsweetened | ½ cup | 57 | 14 | 0 | 0 | -
Cranberry juice cocktail, bottled | ½ cup | 68 | 17 | 0 | 0 | -
Orange juice | ½ cup | 56 | 13 | 0 | 1 | -
Vegetable and fruit juice blends, 100% juice | 1 cup | 113 | 27 | 0 | 1 | -
Milk, low-fat (1%) | 1 cup | 105 | 12 | 0 | 9 | -
Milk, reduced-fat (2%) | 1 cup | 125 | 12 | 0 | 9 | -
Milk, whole | 1 cup | 149 | 12 | 0 | 8 | -
Yogurt, Greek, plain, nonfat | 6 oz | 100 | 6 | 0 | 17 | -
Yogurt, plain, low-fat | 8 oz | 143 | 16 | 0 | 12 | -
Almond milk | 1 cup | 60 | 8 | 1 | 1 | -
Coconut milk | ¼ cup | 138 | 3 | 1 | 1 | -
Oat milk | 1 cup | 60 | 5 | 0 | 1 | -
Soy milk, plain | 1 cup | 100 | 8 | 1 | 7 | -
Corn, cooked | ½ cup | 72 | 16 | 2 | 3 | -
Corn, sweet, yellow, frozen, kernels on cob, unprepared | 1 ear | 122 | 30 | 4 | 4 | -
Peas, green, cooked | ½ cup | 67 | 13 | 4 | 4 | -
Plantain, cooked | 1/3 cup | 60 | 16 | 1 | 0 | -
Potato, baked with skin | 1 small (approx 5 oz) | 128 | 29 | 3 | 3 | -
Potato, boiled, all kinds | ½ cup (approx 3 oz) | 68 | 16 | 1 | 1 | -
Potato, mashed, with milk and butter | ½ cup (approx 4 oz) | 119 | 18 | 2 | 2 | -
Squash, winter, all varieties, baked | 1 cup | 76 | 18 | 6 | 2 | -
Sweet potato, plain | ½ cup (3½ oz) | 90 | 21 | 3 | 2 | -
Yam, cooked | ½ cup (2½ oz) | 79 | 19 | 3 | 1 | -
Asparagus, cooked | ½ cup | 20 | 4 | 2 | 2 | -
Beans, green or yellow, raw | 1 cup | 31 | 7 | 3 | 2 | -
Beets, cooked | ½ cup | 37 | 8 | 2 | 1 | -
Bitter gourd, cooked | 1 cup | 24 | 5 | 3 | 1 | -
Broccoli, cooked, chopped | ½ cup | 27 | 6 | 3 | 2 | -
Brussels sprouts, cooked | ½ cup | 28 | 6 | 2 | 2 | -
Cabbage, cooked, shredded | ½ cup | 17 | 4 | 1 | 1 | -
Carrots, slices, cooked | ½ cup | 27 | 6 | 2 | 1 | -
Cauliflower, cooked, chopped | ½ cup | 14 | 3 | 1 | 1 | -
Celery, cooked | 1 cup | 27 | 6 | 2 | 1 | -
Collard greens, cooked | 1 cup | 63 | 11 | 8 | 5 | -
Cucumber, slices, raw | ½ cup | 8 | 2 | 0 | 0 | -
Eggplant, cooked | 1 cup | 35 | 9 | 3 | 1 | -
Kale, cooked | 1 cup | 36 | 7 | 3 | 2 | -
Lettuce, green leaf | 1 cup shredded | 5 | 1 | 1 | 0 | -
Mushrooms, stir-fried | ½ cup pieces | 14 | 2 | 1 | 2 | -
Okra, cooked | ½ cup | 18 | 4 | 2 | 2 | -
Onions, cooked, chopped | ½ cup | 46 | 11 | 2 | 1 | -
Pea pods, cooked | 1 cup | 67 | 11 | 5 | 5 | -
Peppers (green and red varieties), cooked | 1 cup | 38 | 9 | 2 | 1 | -
Spaghetti squash | 1 cup | 31 | 7 | 2 | 1 | -
Spinach, cooked | 1 cup | 41 | 7 | 4 | 5 | -
Squash, summer, all varieties, raw | ½ cup | 9 | 2 | 1 | 1 | -
Swiss chard, cooked | ½ cup | 18 | 4 | 2 | 2 | -
Tomato, ripe, chopped | 1 cup | 32 | 7 | 2 | 2 | -
Turnips, cooked | ½ cup | 17 | 4 | 2 | 1 | -
Beef, ground, 90% lean meat/ 10% fat, cooked, pan-browned | 1 oz | 65 | 0 | 0 | 8 | -
Beef, liver, raw | 1 oz | 38 | 1 | 0 | 6 | -
Buffalo, cooked, roasted | 1 oz | 37 | 0 | 0 | 8 | -
Cheese, nonfat or fat-free | About 1 oz | 24 | 2 | 0 | 4 | -
Chicken, liver, raw | 1½ oz | 52 | 0 | 0 | 7 | -
Chicken, roasted | ¼ cup | 66 | 0 | 0 | 10 | -
Chicken, ground, cooked, pan-browned | 1 oz | 54 | 0 | 0 | 7 | -
Clams, raw | 1 oz | 24 | 1 | 0 | 4 | -
Cod, raw | 1 oz | 23 | 0 | 0 | 5 | -
Cornish hen, cooked | 1 oz | 38 | 0 | 0 | 7 | -
Crab, raw | 1 oz | 24 | 0 | 0 | 5 | -
Domestic duck, cooked | ¼ cup (1 oz) | 70 | 0 | 0 | 8 | -
Egg whites | 2 | 34 | 0 | 0 | 7 | -
Fish, whiting, cooked | 1 oz | 33 | 0 | 0 | 7 | -
Lamb, kidneys, raw | 1 oz | 27 | 0 | 0 | 4 | -
Lobster, raw | 1 oz | 22 | 0 | 0 | 5 | -
Oysters, fresh | 6 medium | 43 | 2 | 0 | 5 | -
Pork, Canadian bacon, uncooked | 1 oz | 31 | 0 | 0 | 6 | -
Pork, cured, lean, ham | 1 oz | 45 | 1 | 0 | 5 | -
Pork, loin, cooked | 1 oz | 42 | 0 | 0 | 7 | -
Processed sandwich meats with 3 grams of fat or less per oz: turkey ham, sliced, extra lean | About 1 oz (¼ cup pieces) | 43 | 1 | 0 | 7 | -
Rabbit, cooked | 1 oz | 56 | 0 | 0 | 8 | -
Ricotta with part-skim milk | ¼ cup (approx 2 oz) | 86 | 3 | 0 | 7 | -
Roast beef, deli style | 1 slice (½ oz) | 16 | 0 | 0 | 3 | -
Shrimp, raw | 1 oz | 20 | 0 | 0 | 4 | -
Smoked salmon (lox) | 1 oz | 33 | 0 | 0 | 5 | -
Tilapia, raw | 1 oz | 28 | 0 | 0 | 6 | -
Trout, raw | 1 oz | 42 | 0 | 0 | 6 | -
Turkey, ground, cooked, pan-browned | 1 oz | 43 | 0 | 0 | 9 | -
Turkey, pork, and beef sausage, low-fat | 1 oz | 29 | 3 | 0 | 2 | -
Veal cutlet, boneless | 1 oz | 30 | 0 | 0 | 6 | -
Venison, deer, lean, cooked | 1 oz | 40 | 0 | 0 | 8 | -
Wieners (beef franks, fat-free) | 1 (1¾ oz) | 39 | 3 | 0 | 7 | -
Bacon, turkey | 3 slides (1 oz each before cooking) | 66 | 1 | 0 | 5 | -
Beef, ground, 85% lean/ 15% fat, cooked | 1 oz | 71 | 0 | 0 | 7 | -
Beef, tongue | 1 oz | 69 | 0 | 0 | 5 | -
Chicken with skin | 1 oz | 84 | 0 | 0 | 10 | -
Corned beef | 1 oz | 71 | 0 | 0 | 8 | -
Egg | 1 large | 72 | 0 | 0 | 6 | -
Fish fillet, battered or breaded, and fried | About 1 oz | 53 | 4 | 0 | 3 | -
Lamb: chop, leg, or roast, cooked | 1 oz | 67 | 0 | 0 | 7 | -
Lamb, ground, cooked, broiled | 1 oz | 80 | 0 | 0 | 7 | -
Pork, ground | 1 oz | 84 | 0 | 0 | 7 | -
Salmon, Atlantic, cooked | 1 oz | 58 | 0 | 0 | 6 | -
Turkey, with skin, cooked | 1 oz | 85 | 0 | 0 | 9 | -
Bacon, pork | 2 slices (1 oz each before cooking) | 234 | 1 | 0 | 7 | -
Cheese, regular, cheddar | 1 oz | 115 | 0 | 0 | 7 | -
Cheese, regular, Swiss | 1 oz | 108 | 2 | 0 | 8 | -
Pork: spareribs, lean, cooked | 1 oz | 112 | 0 | 0 | 8 | -
Processed sandwich meats with 8 grams of fat or more per oz: hard salami | 1 oz | 119 | 0 | 0 | 6 | -
Sausage with 8 grams fat or more per oz: chorizo, pork and beef | 1 oz | 129 | 1 | 0 | 7 | -
Beans: black, cooked or canned, drained and rinsed | ½ cup | 114 | 20 | 8 | 8 | -
Beans: garbanzo, cooked or canned, drained and rinsed | ½ cup | 134 | 22 | 6 | 7 | -
Beans: kidney, cooked or canned, drained and rinsed | ½ cup | 108 | 19 | 6 | 7 | -
Beans: navy, cooked or canned, drained and rinsed | ½ cup | 127 | 24 | 10 | 7 | -
Edamame, frozen | ½ cup | 65 | 5 | 3 | 6 | -
Falafel | 3 patties (about 2¼ inches across) | 170 | 16 | 2 | 7 | -
Hummus | 1/3 cup | 136 | 12 | 5 | 6 | -
Lentils, cooked | ½ cup | 115 | 20 | 8 | 9 | -
Meatless bacon | 2 strips (approx ½ oz) | 31 | 1 | 0 | 1 | -
Meatless burger, vegan | 1 patty (about 2½ oz) | 94 | 6 | 4 | 12 | -
Meatless chicken | 1/3 cup | 125 | 2 | 2 | 13 | -
Meatless frankfurter | 1 (2½ oz) | 163 | 5 | 3 | 14 | -
Meatless luncheon slices | 1 slice (½ oz) | 26 | 1 | 0 | 2 | -
Meatless sausage | 1 link (1 oz) | 72 | 3 | 1 | 5 | -
Split peas cooked | ½ cup | 116 | 21 | 8 | 8 | -
Tofu, firm | 1 slice | 52 | 2 | 0 | 6 | -
Almonds | 6 | 42 | 2 | 1 | 2 | 4
Avocado, fresh | 1 (approx 5 oz) | 227 | 12 | 9 | 3 | 21
Flaxseeds, ground | 1½ tbsp | 56 | 3 | 3 | 2 | 4
Mayonnaise, regular | 1 tbsp | 103 | 0 | 0 | 0 | 12
Mayonnaise-style salad dressing, regular | 1 tbsp | 94 | 0 | 0 | 0 | 10
Nut butters (trans fat-free): almond butter, cashew butter, peanut butter | 1 tbsp | 97 | 5 | 1 | 2 | 8
Oil: canola, corn, cottonseed, grape seed, olive, peanut, safflower, soybean, sunflower | 1 tsp | 40 | 0 | 0 | 0 | 5
Olives, green, pickled | 10 | 39 | 1 | 1 | 0 | 4
Pecans | ¼ oz | 49 | 1 | 1 | 1 | 5
Walnuts, English | ½ oz | 93 | 2 | 1 | 2 | 9
Butter, light, stick | 1 tsp | 23 | 0 | 0 | 0 | 3
Cream, half and half | 2 tbsp | 39 | 1 | 0 | 1 | 3
Cream cheese, fat-free | 1½ tbsp (1 oz) | 28 | 2 | 0 | 4 | 0
Oil: coconut, palm | 1 tsp | 39 | 0 | 0 | 0 | 5
Shortening, lard and vegetable oil | 1 tsp | 38 | 0 | 0 | 0 | 4
Sour cream, reduced-fat | 3 tbsp | 65 | 3 | 0 | 3 | 5
Beef stew, canned | 7 oz | 194 | 15 | 2 | 9 | -
Chili with meat and beans | About 5 oz | 214 | 6 | 2 | 17 | -
Lasagna with meat | 8 oz | 423 | 26 | 3 | 25 | -
Mac and cheese with cheese sauce | 7 oz | 310 | 44 | 2 | 13 | -
Spaghetti with meatballs | About 5 oz | 228 | 21 | 2 | 11 | -
Coleslaw | ½ cup | 146 | 14 | 2 | 1 | -
Potato salad | ½ cup | 179 | 14 | 2 | 3 | -
Tuna salad | ½ cup (3½ oz) | 192 | 10 | 0 | 16 | -
Chicken noodle soup | 1 cup (about 8 oz) | 100 | 9 | 2 | 8 | -
Clam chowder (made with low-fat milk) | 1 cup (about 8½ oz) | 154 | 19 | 1 | 8 | -
Egg drop soup | 1 cup (about 8½ oz) | 65 | 10 | 1 | 3 | -
Split pea soup | 1 cup (about 9 oz) | 180 | 30 | 5 | 10 | -
Tomato soup (made with water) | 1 cup (about 8½ oz) | 74 | 16 | 2 | 2 | -
Brownies | About 1 oz | 115 | 18 | 1 | 1 | -
Cake, unfrosted | 1 piece (2½ oz) | 264 | 42 | 1 | 4 | -
Cookies, chocolate chip | 2 cookies (2¼ inches across) | 118 | 16 | 0 | 1 | -
Cupcake, chocolate, with frosting, low fat | 1 cupcake | 131 | 30 | 0 | 2 | -
Large cookie, raisin, soft | 1 cookie | 60 | 10 | 0 | 1 | -
Frozen pops, sugar free | 1 (1¾ fl oz) | 12 | 3 | 0 | 0 | -
Ice cream, fat-free | ½ cup | 92 | 20 | 1 | 3 | -
Ice cream, no sugar added | ½ cup | 115 | 15 | 0 | 3 | -
Pie, blueberry, commercially prepared | 1 piece (1/6 of 8-inch pie) | 271 | 41 | 1 | 2 | -
Pie, pecan, commercially prepared | 1 slice | 541 | 79 | 3 | 6 | -
Pie, pumpkin, commercially prepared | 1 slice | 323 | 46 | 2 | 5 | -
Sandwich cookies with cream filling | 2 small (about 1 oz) | 111 | 17 | 1 | 1 | -
Yogurt, frozen, nonfat | 1/3 cup | 47 | 9 | 1 | 2 | -
Agave, syrup | 1 tbsp | 64 | 16 | 0 | 0 | -
Candy, chocolate, dark or milk type | 1 oz | 156 | 17 | 2 | 1 | -
Honey | 1 tbsp | 64 | 17 | 0 | 0 | -
Jam and preserves | 1 tbsp | 56 | 14 | 0 | 0 | -
Maple syrup | 2 tbsp | 104 | 27 | 0 | 0 | -
Sugar | 1 tsp | 16 | 4 | 0 | 0 | -
Syrup, chocolate | 2 tbsp | 109 | 25 | 1 | 1 | -
Syrup, reduced-calorie (pancake type) | 2 tbsp | 50 | 13 | 0 | 0 | -
Balsamic vinegar | 1 tbsp | 14 | 3 | 0 | 0 | -
Barbecue sauce | 3 tbsp | 88 | 21 | 1 | 0 | -
Ketchup | 1 tbsp | 17 | 5 | 0 | 0 | -
Marinara, pasta, or spaghetti sauce | ½ cup | 66 | 10 | 2 | 2 | -
Mustard | 1 tsp | 3 | 0 | 0 | 0 | -
Salad dressing, Caesar, fat-free | 1 tbsp | 22 | 5 | 0 | 0 | -
Salad dressing, Italian, fat-free | 1 tbsp | 7 | 1 | 0 | 0 | -
Salad dressing, ranch, fat-free | 1 tbsp | 17 | 4 | 0 | 0 | -
Salsa | 2 tbsp | 10 | 2 | 1 | 1 | -
Soy sauce | 1 tbsp | 11 | 1 | 0 | 2 | -
Sweet and sour sauce | 3 tbsp | 79 | 20 | 0 | 0 | -
Teriyaki sauce | 1 tbsp | 16 | 3 | 0 | 1 | -
Burrito, beef and bean | 1 (5 oz) | 332 | 43 | 6 | 10 | -
Chicken breast or wing, breaded and fried | 1 piece (about 3 oz) | 247 | 10 | 0 | 18 | -
Chicken drumstick, breaded and fried | 1 (about 3 oz) | 200 | 6 | 0 | 16 | -
Chicken nuggets, frozen | 6 pieces (about 4 oz) | 281 | 18 | 1 | 13 | -
Chicken parmesan without pasta | About 5 oz | 307 | 16 | 1 | 24 | -
Chicken thigh, breaded and fried | 2 pieces (about 5 oz) | 431 | 16 | 0 | 30 | -
Hush puppies | 1 piece (about 1 oz) | 65 | 9 | 1 | 1 | -
Tortellini, pasta with cheese filling | ¾ cup (about 3 oz) | 249 | 38 | 2 | 11 | -
Pizza, cheese, regular crust | 1/8 of a 14-inch pizza (about 4 oz) | 284 | 36 | 3 | 12 | -
Pizza, cheese, thin crust | 1/8 of a 14-inch pizza (about 3 oz) | 223 | 23 | 2 | 9 | -
Eggroll | 1 (about 3 oz) | 222 | 24 | 2 | 7 | -
Fortune cookies | 1 cookie | 30 | 7 | 0 | 0 | -
Fried rice, meatless | 1 cup (about 5 oz) | 238 | 45 | 2 | 6 | -
Hot-and-sour soup | 1 cup (about 8 oz) | 91 | 10 | 1 | 6 | -
Noodles, flat, crunchy | 1 cup (about 1½ oz) | 234 | 23 | 1 | 5 | -
Sweet and sour chicken | 6 oz | 441 | 42 | 2 | 18 | -
Vegetable lo mein | 1 cup (about 5 oz) | 165 | 27 | 2 | 6 | -
Burrito with beans and cheese | 1 burrito (about 6½ oz) | 379 | 58 | 8 | 14 | -
Chicken and rice | 1 cup (5 oz) | 245 | 28 | 2 | 17 | -
Empanadas | 1 piece (about 3 oz) | 298 | 28 | 2 | 10 | -
Nachos with cheese | 1 serving (about 3 oz) | 274 | 28 | 3 | 3 | -
Quesadilla, cheese only | 1 quesadilla, 5-6 inch diameter (about 3 oz) | 342 | 22 | 2 | 15 | -
Rice and black beans | 1 cup (5 oz) | 220 | 36 | 5 | 7 | -
Taco, hard shell, with beef, cheese, and lettuce | 1 small taco (about 2½ oz) | 156 | 14 | 3 | 6 | -
Taco salad | 1 salad (3½ oz) | 170 | 15 | 3 | 7 | -
Biscuit with egg, cheese, and bacon | 1 sandwich (about 5 oz) | 436 | 35 | 0 | 17 | -
Cheeseburger, single, regular, with condiments | 1 burger (about 4½ oz) | 343 | 32 | 2 | 17 | -
Crispy chicken fillet sandwich, with lettuce and mayo | 1 sandwich (about 5½ oz) | 420 | 42 | 2 | 17 | -
English muffin with egg, cheese, and sausage | 1 sandwich (about 6 oz) | 472 | 29 | 0 | 22 | -
Fish sandwich with tartar sauce and cheese | 1 sandwich (about 5 oz) | 374 | 35 | 1 | 15 | -
Grilled chicken fillet sandwich with lettuce, tomatoes, and spread | 1 sandwich (about 8 oz) | 419 | 39 | 2 | 40 | -
Hamburger, regular, with condiments | 1 burger (about 3 oz) | 255 | 29 | 2 | 13 | -
Hot dog plain with bun | 1 hot dog (about 3½ oz) | 242 | 18 | 0 | 10 | -
Submarine sandwich, cold cut on white bread with lettuce and tomato | 1 (6-inch sub; 7 oz) | 417 | 40 | 2 | 21 | -
French fries | 1 small order (about 2½ oz) | 229 | 30 | 3 | 2 | -
French fries | 1 medium order (about 4 oz) | 378 | 50 | 5 | 4 | -
French fries | 1 large order (about 5½ oz) | 497 | 66 | 6 | 5 | -
Fish sticks | 1 stick (1 oz) | 78 | 6 | 0 | 3 | -
Hash browns | 1 cup (about 5½ oz) | 413 | 55 | 5 | 5 | -
Onion rings, breaded and fried | 18 rings (about 4 oz) | 481 | 51 | 3 | 5 | -
Hot fudge sundae | 1 (about 6 oz) | 333 | 54 | 1 | 7 | -
Milk shake, thick chocolate | 1 shake (about 10½ oz) | 357 | 63 | 1 | 9 | -
Soft-serve ice cream with cone, vanilla | 1 (about 4 oz) | 196 | 32 | 0 | 5 | -
Beer, light | 12 fl oz | 103 | 6 | 0 | 1 | -
Beer, regular | 12 fl oz | 153 | 13 | 0 | 2 | -
Daiquiri | 4½ fl oz | 253 | 9 | 0 | 0 | -
Distilled spirits (80 proof): vodka, rum, gin, whiskey | 1½ fl oz | 97 | 0 | 0 | 0 | -
Dry, red or white wine | 5 fl oz | 125 | 4 | 0 | 0 | -
Liqueur, coffee (53 proof) | 1½ fl oz | 175 | 24 | 0 | 0 | -
Margarita | 3 fl oz | 153 | 7 | 0 | 0 | -
Piña colada | 4½ fl oz | 246 | 32 | 0 | 1 | -
Sake | 4 fl oz | 156 | 6 | 0 | 1 | -
Wine, dessert, sweet | 3½ fl oz | 165 | 14 | 0 | 0 | -`;
