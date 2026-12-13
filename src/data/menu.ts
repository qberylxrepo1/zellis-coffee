export interface MenuItem {
  id: string;
  name: string;
  price: number; // MYR
  description: string;
  image: string;
  categories: string[];
  badge?: string;
}

export interface MenuCategory {
  id: string;
  label: string;
}

export const STORE_INFO = {
  name: "Zellis Coffee - Taman Merdeka",
  shortName: "Zellis Coffee",
  cuisines: ["Western", "Coffee", "Chocolate Drink"],
  address:
    "No. 47, Jalan M19, Taman Merdeka, 75350 Batu Berendam, Melaka, Malaysia",
  coordinates: {
    lat: "2.2597",
    lng: "102.2389",
  },
  rating: 5.0,
  ratingCount: 95,
  heroImage:
    "https://huawei-food-cms.grab.com/compressed_webp/merchants/1-C8BBVZEHGLEHTJ/hero/a0fb7866eec540d0833881e91447b65c_1782200960040021968.webp",
  hoursSummary: "Mon–Fri 10:00–22:30 · Sat 08:00–22:30 · Sun 09:00–22:00",
  hours: [
    { day: "Monday", open: "10:00–22:00" },
    { day: "Tuesday", open: "10:00–22:30" },
    { day: "Wednesday", open: "10:00–22:30" },
    { day: "Thursday", open: "10:00–22:30" },
    { day: "Friday", open: "10:00–22:30" },
    { day: "Saturday", open: "08:00–22:30" },
    { day: "Sunday", open: "09:00–22:00" },
  ],
};

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: "for-you", label: "For You" },
  { id: "seasonal", label: "Seasonal Beverages" },
  { id: "cream-crown", label: "Cream Crown Series" },
  { id: "best-seller", label: "Best Seller" },
  { id: "signature", label: "Zellis Signature" },
  { id: "coffee", label: "Coffee Series" },
  { id: "hot-coffee", label: "Hot Coffee Series" },
  { id: "chocolate", label: "Chocolate Series" },
  { id: "matcha", label: "Matcha Series" },
  { id: "taro", label: "Taro Series" },
  { id: "soda", label: "Sparkling Soda" },
  { id: "side-dish", label: "Side Dish" },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "loaded-fries-cheese-meatball",
    name: "Loaded Fries Cheese Meatball",
    price: 13.9,
    description:
      "Crispy fries with juicy meatball smothered in creamy cheese sauce.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026092311502151025/photo/menueditor_item_04010b07b9ce4467a313b17d77f361c5_1790391834881672304.webp",
    categories: ["for-you", "side-dish"],
    badge: "Popular",
  },
  {
    id: "iced-italian-crown-latte",
    name: "Iced Italian Crown Latte",
    price: 16.9,
    description:
      "Double espresso with fresh milk & topped with our signature creamy Italy Crown. Smooth, rich & irresistibly indulgent.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026092012454396812/photo/menueditor_item_c24cd6dbed2440f9bcd25fc4969a68cc_1793023280689745683.webp",
    categories: ["for-you", "cream-crown"],
    badge: "Crown",
  },
  {
    id: "midnight-velvet-cream-crown",
    name: "Midnight Velvet Cream Crown",
    price: 16.9,
    description:
      "A rich fusion of double-shot espresso and dark chocolate, balanced with chocolate syrup and smooth milk, topped with our silky espresso cream crown.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026101914572263845/photo/menueditor_item_1c1f8b5325234e9db29d9ef82c1e445a_1793149635624794120.webp",
    categories: ["for-you", "cream-crown"],
    badge: "Crown",
  },
  {
    id: "iced-nuttela-dark-choco",
    name: "Iced Nuttela Dark choco",
    price: 16.9,
    description:
      "Rich dark chocolate blended with creamy milk and luscious Nutella, served ice-cold for a smooth, decadent chocolate experience.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026090911034402456/photo/menueditor_item_113e1349108c42c3a5fb43987ec8faf9_1793766074604575387.webp",
    categories: ["for-you", "chocolate"],
  },
  {
    id: "zellis-meatball-blackpepper",
    name: "Zellis Meatball Blackpepper",
    price: 11.9,
    description:
      "Meatball yang diperap dan di grill dengan sos perapan homemade, bersama mashpotato yang lembut dan gebu.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026071503034826104/photo/menueditor_item_944ab61f978e47e2abbd3308211c7949_1784084505849758418.webp",
    categories: ["for-you", "side-dish"],
  },
  {
    id: "blackflorest-cafelatte",
    name: "Blackflorest CafeLatte",
    price: 15.9,
    description:
      "Rich espresso, creamy milk and fruity sweetness, crowned with our signature Chocolate Cream Crown. Exclusively in December.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026120203182478279/photo/menueditor_item_d8346d52db6c480380596c6a90db2ef6_1796181445525917294.webp",
    categories: ["for-you", "seasonal"],
    badge: "December Special",
  },
  {
    id: "iced-spanish-latte",
    name: "Iced Spanish Latte",
    price: 13.9,
    description:
      "Smooth espresso latte blended with sweet condensed milk and fresh milk. Rich, creamy and refreshing. Served cold in a 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063037135023/photo/menueditor_item_9d0059271e584768a307841356399ec1_1793023396136016241.webp",
    categories: ["for-you", "best-seller"],
    badge: "Best Seller",
  },
  {
    id: "matcha-strawberry",
    name: "Matcha Strawberry",
    price: 15.9,
    description:
      "Premium Japanese matcha blended with fresh milk and sweet strawberry. Smooth, refreshing and perfectly balanced in every sip.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026071211523135010/photo/menueditor_item_5ac113aac10547639c01318a1592d53b_1793417854176525066.webp",
    categories: ["for-you", "matcha"],
  },
  {
    id: "iced-salted-caramel-latte",
    name: "Iced Salted Caramel Latte",
    price: 13.9,
    description:
      "Smooth espresso latte blended with rich salted caramel sauce. Sweet, creamy and refreshing. Served cold in a 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063036070609/photo/menueditor_item_74897e3aec804e28a51a95081ffb425f_1793023427660086576.webp",
    categories: ["best-seller"],
    badge: "Best Seller",
  },
  {
    id: "iced-hazelnut-latte",
    name: "Iced Hazelnut Latte",
    price: 13.9,
    description:
      "Smooth espresso latte blended with rich hazelnut flavour. Creamy and refreshing. Served cold in a 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063037110706/photo/menueditor_item_0d3ce8650fad4f308bbb889c081ecf32_1793023459774625982.webp",
    categories: ["best-seller"],
    badge: "Best Seller",
  },
  {
    id: "iced-biscoff-latte",
    name: "Iced Biscoff Latte",
    price: 14.9,
    description:
      "Premium espresso blended with fresh milk and rich Biscoff spread. Smooth, creamy and balanced with caramelised biscuit flavour.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026071212430315181/photo/menueditor_item_7fd337d39acf41c78d4c68fc8de8f102_1793239107280008762.webp",
    categories: ["best-seller"],
    badge: "Best Seller",
  },
  {
    id: "zellis-mango-coffee-latte",
    name: "Zellis Mango Coffee Latte",
    price: 14.9,
    description:
      "Sweet tropical mango blended with creamy milk and rich espresso for a refreshing, smooth coffee experience.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026081703505858199/photo/menueditor_item_03d41627bc774ce6a805d4c1fb52ce80_1793417604708771036.webp",
    categories: ["signature"],
    badge: "Signature",
  },
  {
    id: "banana-salted-caramel-latte",
    name: "Banana Salted Caramel Latte",
    price: 14.9,
    description: "Creamy banana, rich espresso & a touch of salted caramel.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026081516225542977/photo/menueditor_item_c4b4806a74634e978d67a92ec7f2aa73_1793417718301146636.webp",
    categories: ["signature"],
    badge: "Signature",
  },
  {
    id: "zellis-shaken-espresso",
    name: "Zellis Shaken Espresso",
    price: 13.9,
    description:
      "Double-shot espresso shaken with smooth milk, vanilla syrup and rich caramel sauce for a velvety texture.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026111802152171559/photo/menueditor_item_ac0f9c92931d4dabbae29ab27cab69ea_1794968033899632925.webp",
    categories: ["coffee"],
  },
  {
    id: "iced-caramel-cappuccino",
    name: "Iced Caramel Cappuccino",
    price: 14.9,
    description:
      "Rich espresso, creamy milk and smooth caramel, topped with velvety foam and a delicate dusting of cocoa.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026111310183582487/photo/menueditor_item_1ea873fcb64f4e06b00d302c72fdbbf3_1794565002385002384.webp",
    categories: ["coffee"],
  },
  {
    id: "caramel-macchiato-iced",
    name: "Caramel Macchiato iced",
    price: 14.9,
    description:
      "Bold espresso meets creamy fresh milk, topped with velvety foam and a smooth caramel drizzle.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026090610530189260/photo/menueditor_item_0fe14778ac564b45a62c6024b21fabcd_1793591942920836241.webp",
    categories: ["coffee"],
  },
  {
    id: "tiramisu-crown-latte-iced",
    name: "Tiramisu Crown Latte Iced",
    price: 16.9,
    description:
      "Rich espresso with tiramisu, fresh milk and a silky tiramisu cream crown, finished with cocoa dust.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026100614121419351/photo/menueditor_item_6eeb28f443544d298c600e75c88f1651_1793417446300294565.webp",
    categories: ["coffee"],
  },
  {
    id: "iced-buttercream-latte",
    name: "Iced ButterCream Latte",
    price: 14.9,
    description:
      "Premium espresso blended with fresh milk and topped with silky buttercream. Smooth, creamy and balanced.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026070410341455451/photo/menueditor_item_0dc4cc5c17dd44d7a33ab60bcc65490a_1793419050940188380.webp",
    categories: ["coffee"],
  },
  {
    id: "iced-pistachio-latte",
    name: "Iced Pistachio Latte",
    price: 15.9,
    description:
      "Rich espresso latte topped with our signature creamy pistachio blend. Smooth, nutty and refreshing. 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063036098058/photo/menueditor_item_6dbc47e57af24cfaa660798ee45a3b2b_1793419416189258426.webp",
    categories: ["coffee"],
  },
  {
    id: "iced-latte",
    name: "Iced Latte",
    price: 11.9,
    description:
      "Espresso blended with fresh milk. Smooth, creamy and refreshing. Served cold in a 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063037157674/photo/menueditor_item_6fd406a3bd1b442ca79c7c2dbf75e924_1793766638086122713.webp",
    categories: ["coffee"],
  },
  {
    id: "iced-americano",
    name: "Iced Americano",
    price: 8.5,
    description:
      "Bold espresso poured over ice. Clean, smooth and refreshing. Served cold in a 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026062413202861947/photo/menueditor_item_a7d198e39b6441a9b52ba9a2427ea721_1793765978603405680.webp",
    categories: ["coffee"],
  },
  {
    id: "iced-mango-americano",
    name: "Iced Mango Americano",
    price: 9.5,
    description:
      "Kombinasi mangga segar dan rasa kopi amerika yang menyegarkan.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026092205585608779/photo/menueditor_item_20819035e8a440d3af8c0e6f46b94c4d_1793766029548978569.webp",
    categories: ["coffee"],
  },
  {
    id: "iced-orange-americano",
    name: "Iced Orange Americano",
    price: 9.5,
    description:
      "Freshly brewed espresso paired with sweet citrus orange for a refreshing balance of bold coffee and fruity notes.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026080214580402320/photo/menueditor_item_2e80776c36104118b00e3a9097413a5f_1793766005815498181.webp",
    categories: ["coffee"],
  },
  {
    id: "hot-americano",
    name: "Hot Americano",
    price: 7.5,
    description:
      "Bold espresso diluted with hot water. Clean, smooth and aromatic. Served hot in a 12oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026062413191053334/photo/menueditor_item_16c567b6772844f7b8a933c7ba2ff942_1782306942348427239.webp",
    categories: ["hot-coffee"],
  },
  {
    id: "hot-latte",
    name: "Hot Latte",
    price: 10.9,
    description:
      "Espresso blended with steamed fresh milk. Smooth, creamy and comforting. Served hot in a 12oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063037160586/photo/0644cb9410f9437a828442be57a58324_1782201109557926285.webp",
    categories: ["hot-coffee"],
  },
  {
    id: "hot-spanish-latte",
    name: "Hot Spanish Latte",
    price: 12.9,
    description:
      "Smooth espresso latte blended with sweet condensed milk and steamed fresh milk. Served hot in a 12oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063037143122/photo/menueditor_item_92bcae9a2acf4319b8aa6ae57eb8cf49_1782221758033649032.webp",
    categories: ["hot-coffee"],
  },
  {
    id: "hot-salted-caramel-latte",
    name: "Hot Salted Caramel Latte",
    price: 12.9,
    description:
      "Smooth espresso latte blended with rich salted caramel sauce. Served hot in a 12oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063036089051/photo/menueditor_item_e9ace99acffc4a9296e1d1bef7314279_1782222100498392651.webp",
    categories: ["hot-coffee"],
  },
  {
    id: "hot-pistachio-latte",
    name: "Hot Pistachio Latte",
    price: 14.9,
    description:
      "Rich espresso latte topped with our signature creamy pistachio blend. Served hot in a 12oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063036101989/photo/f106e3d5b1874211866d121f36346120_1782201192550733990.webp",
    categories: ["hot-coffee"],
  },
  {
    id: "hot-hazelnut-latte",
    name: "Hot Hazelnut Latte",
    price: 12.9,
    description:
      "Smooth espresso latte blended with rich hazelnut flavour. Creamy, aromatic and comforting. 12oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063037127841/photo/menueditor_item_568e49f01b5d4d7fa7bdcce2c8cede76_1782221872095945788.webp",
    categories: ["hot-coffee"],
  },
  {
    id: "iced-chocolate-pistachio",
    name: "Iced Chocolate Pistachio",
    price: 15.9,
    description:
      "Rich chocolate topped with our signature creamy pistachio blend. Smooth, nutty and refreshing. 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026073101591147281/photo/menueditor_item_e3dd0e34c30f40f5aab81de8aa716db9_1794364268431862163.webp",
    categories: ["chocolate"],
  },
  {
    id: "iced-oreo-chocolate-milk",
    name: "Iced Oreo Chocolate Milk",
    price: 15.9,
    description:
      "Rich chocolate blended with fresh milk and topped with crunchy Oreo crumbs.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026070902272310040/photo/menueditor_item_caadc3c774ea4f8182fe4c13d1a06a58_1783563924393470687.webp",
    categories: ["chocolate"],
  },
  {
    id: "ice-spanish-chocolate",
    name: "Ice Spanish Chocolate",
    price: 13.9,
    description:
      "Rich chocolate latte blended with fresh milk. Smooth, creamy and refreshing. Served cold in a 16oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063036051398/photo/menueditor_item_b327195e547e4dd99d8d39cde5a93384_1793417780911881948.webp",
    categories: ["chocolate"],
  },
  {
    id: "hot-spanish-chocolate",
    name: "Hot Spanish Chocolate",
    price: 12.9,
    description:
      "Rich chocolate latte blended with sweet condensed milk and steamed fresh milk. Served hot in a 12oz cup.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE20260623063036067551/photo/menueditor_item_bf802ca4a3a9438ba38344c17e8fa519_1782221627284215622.webp",
    categories: ["chocolate"],
  },
  {
    id: "matcha-mango-latte",
    name: "Matcha Mango Latte",
    price: 15.9,
    description:
      "Creamy matcha meets sweet tropical mango — smooth, refreshing and uniquely Zellis.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026081610420307704/photo/menueditor_item_41542bfffb404659ba9351c54311ed80_1793418301335769370.webp",
    categories: ["matcha"],
  },
  {
    id: "banana-matcha-latte",
    name: "Banana Matcha Latte",
    price: 14.9,
    description:
      "Premium matcha blended with creamy fresh milk and sweet banana, creating a smooth, refreshing balance.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026081704031850105/photo/menueditor_item_722dfaef293c4eef92654f273b82048b_1793418021987746522.webp",
    categories: ["matcha"],
  },
  {
    id: "matcha-pistachio-latte",
    name: "Matcha Pistachio Latte",
    price: 15.9,
    description:
      "Premium matcha with creamy milk and rich pistachio — smooth, nutty and refreshing in every sip.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026080803060582841/photo/menueditor_item_c054cb0643084b918dde262cc9c24858_1793418126009973265.webp",
    categories: ["matcha"],
  },
  {
    id: "iced-matcha-latte",
    name: "Iced Matcha Latte",
    price: 13.9,
    description: "Matcha lembut dengan rasa krim yang segar dan menenangkan.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026071212010333190/photo/menueditor_item_dff5e624a2e246a9b5ab557f84e5f778_1793417659065317292.webp",
    categories: ["matcha"],
  },
  {
    id: "matcha-nutella-latte",
    name: "Matcha Nutella Latte",
    price: 15.9,
    description:
      "Kopi Matcha Nutella lembut berkrim dengan rasa matcha dan Nutella yang pekat.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026080523402359691/photo/menueditor_item_ab7afedbd36f4caba138c2204888f7ae_1793417884071896346.webp",
    categories: ["matcha"],
  },
  {
    id: "matcha-biscoff-cream-latte",
    name: "Matcha Biscoff Cream Latte",
    price: 16.9,
    description:
      "Premium Japanese matcha blended with fresh milk and topped with creamy Biscoff spread.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026071211555804083/photo/menueditor_item_6835571b53b6443ab52d405d5debbc89_1793418207811298148.webp",
    categories: ["matcha"],
  },
  {
    id: "taro-cream-latte",
    name: "Taro Cream latte",
    price: 14.9,
    description: "Velvety taro milk crowned with smooth sweet cream.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026111806105298065/photo/menueditor_item_f8f29087fda649db811d65ef00fbb069_1794982181337311991.webp",
    categories: ["taro"],
  },
  {
    id: "iced-taro-tiramisu",
    name: "Iced Taro Tiramisu",
    price: 14.9,
    description:
      "Kelembutan taro yang creamy, dipadankan dengan tiramisu cream yang lembut dan sentuhan cocoa di atas.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026092107144437296/photo/menueditor_item_8d8de158a68d4509ab921a3accfaf35f_1789974682359588808.webp",
    categories: ["taro"],
  },
  {
    id: "taro-matcha-latte",
    name: "Taro Matcha Latte",
    price: 15.9,
    description:
      "Menggabungkan kelembutan taro yang berkrim dengan keunikan matcha premium yang earthy.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026090513361339520/photo/menueditor_item_be730606dc304f0cb304332e2f7a193a_1788615291909511099.webp",
    categories: ["taro"],
  },
  {
    id: "passion-fruit-vanilla",
    name: "Passion Fruit Vanilla",
    price: 8.9,
    description:
      "Sweet and tangy flavour of passion fruit with a delicate touch of aromatic vanilla and refreshing fizz.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026110210032998120/photo/menueditor_item_de43c940ec154b30a665f145cc33527d_1793613603135041288.webp",
    categories: ["soda"],
  },
  {
    id: "strawberry-sparkling",
    name: "Strawberry Sparkling",
    price: 8.9,
    description: "Rasa segar dan premium dari strawberi bersama soda yang berkilau.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026091507411086604/photo/menueditor_item_e1d0838f24354967b6de02a46614b30a_1789457831913239104.webp",
    categories: ["soda"],
  },
  {
    id: "mango-fizz",
    name: "Mango Fizz",
    price: 8.9,
    description:
      "Sparkling fruit drink dengan rasa mangga yang juicy, manis dan menyegarkan bersama aroma pudina.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026090106591933141/photo/menueditor_item_1e59613220944ed9a8bd36e5e0a55a63_1788245845759325374.webp",
    categories: ["soda"],
  },
  {
    id: "zellis-pink-raspberry-sparkler",
    name: "Zellis Pink Raspberry sparkler",
    price: 8.9,
    description:
      "Sparkling raspberry yang menyegarkan dengan gabungan rasa lychee masam-manis dan soda bergelembung.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026090106545185249/photo/menueditor_item_d1849f5fd13c4bddb769dc9febd5b506_1788245519854626574.webp",
    categories: ["soda"],
  },
  {
    id: "blue-zesty-orange",
    name: "Blue Zesty Orange",
    price: 8.0,
    description:
      "Sparkling orange drink with a refreshing citrusy twist and a cool fizzy finish.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026090106504690601/photo/menueditor_item_85399903a9f44cee9af8dc7e9c902b15_1788245326464749218.webp",
    categories: ["soda"],
  },
  {
    id: "cheezy-beef-nachos",
    name: "Cheezy Beef Nachos",
    price: 15.9,
    description:
      "Crispy tortilla chips loaded with savoury seasoned beef, fresh vegetables and rich creamy cheese sauce.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026121010052955852/photo/menueditor_item_4447f3052f2145a1bcd0621a0005eb41_1796897037052007188.webp",
    categories: ["side-dish"],
  },
  {
    id: "loaded-fries-chicken-crispy",
    name: "Loaded Fries Chicken Crispy",
    price: 15.9,
    description:
      "Crispy fries topped with crunchy fried chicken, special Zellis cheese sauce, parmesan and spicy drizzle.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026112110544449455/photo/menueditor_item_994e17963e604243bb0df9f9c7e753a0_1795258249761023654.webp",
    categories: ["side-dish"],
  },
  {
    id: "loaded-crazy-meatball",
    name: "Loaded Crazy Meatball",
    price: 16.9,
    description:
      "Lapisan bawah mashpotato yang gebu, meatball grill perapan premium dengan sos blackpepper padu dan cheese mayonis.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026071503124600420/photo/menueditor_item_af58dfadacfc4e3f90afd1a4a72a6ca0_1784084960559910997.webp",
    categories: ["side-dish"],
  },
  {
    id: "zellis-swedish-meatball",
    name: "Zellis Swedish Meatball",
    price: 14.9,
    description:
      "Bola daging yang diperap dan di grill smoke bersama mashpotato yang lembut gebu dan sos blackpepper homemade.",
    image:
      "https://huawei-food-cms.grab.com/compressed_webp/items/MYITE2026071503083646011/photo/menueditor_item_8a9a15ee3c20472b8d498ec2c7238581_1784084657469298680.webp",
    categories: ["side-dish"],
  },
];
