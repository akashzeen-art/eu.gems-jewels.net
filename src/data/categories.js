/** Mega-menu data matching live rudraksha-ratna.com hover dropdowns */
import { CURATED_PUJAS } from './curatedPujas'
import { GEMSTONE_SECTION_IMAGES } from './gemstoneImages.js'

const G = GEMSTONE_SECTION_IMAGES

export const rudrakshaDropdown = {
  columns: [
    {
      title: "Nepal Rudraksha",
      to: "/p/rudraksha-1-mukhi---21-mukhi",
      img: "https://gems.b-cdn.net/01-nepal-rudraksha.jpg",
      showViewAll: true,
      links: [
        { label: "1 Mukhi Half Moon Regular", to: "/buy/one-mukhi-half-moon", img: "https://gems.b-cdn.net/nepal_rudraksh/01_1_Mukhi_Half_Moon.jpg" },
        { label: "2 Mukhi Nepal Regular", to: "/buy/rare-two-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/02_2_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "3 Mukhi Nepali Rudraksha - Regular", to: "/buy/three-mukhi-round-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/03_3_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "4 Mukhi Nepali Rudraksha - Regular", to: "/buy/four-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/04_4_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "5 Mukhi Nepali Rudraksha - Regular", to: "/buy/five-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/05_5_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "6 Mukhi Nepali Rudraksha - Regular", to: "/buy/six-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/06_6_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "7 Mukhi Nepali Rudraksha - Regular", to: "/buy/seven-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/07_7_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "8 Mukhi Nepali Rudraksha - Regular", to: "/buy/eight-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/08_8_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "9 Mukhi Nepal Regular", to: "/buy/nine-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/09_9_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "10 Mukhi Nepal Regular", to: "/buy/ten-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/10_10_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "11 Mukhi Nepal Regular", to: "/buy/eleven-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/11_11_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "12 Mukhi Nepal Regular", to: "/buy/twelve-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/12_12_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "13 Mukhi Nepal Regular", to: "/buy/thirteen-mukhi-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/13_13_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "14 Mukhi Nepal Regular", to: "/buy/fourteen-mukhi-from-nepal-clxi", img: "https://gems.b-cdn.net/nepal_rudraksh/14_14_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "15 Mukhi Nepal Regular", to: "/buy/fifteen-mukhii-from-nepal-lxxii", img: "https://gems.b-cdn.net/nepal_rudraksh/15_15_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "16 Mukhi Nepal Regular", to: "/buy/16-mukhi-from-nepal-cxlvii", img: "https://gems.b-cdn.net/nepal_rudraksh/16_16_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "17 Mukhi Nepal Regular", to: "/buy/17-mukhi-from-nepal-xcix", img: "https://gems.b-cdn.net/nepal_rudraksh/17_17_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "18 Mukhi Nepal Regular", to: "/buy/18-mukhi-from-nepal-clxi", img: "https://gems.b-cdn.net/nepal_rudraksh/18_18_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "19 Mukhi Nepal Regular", to: "/buy/19-mukhi-from-nepal-large-v", img: "https://gems.b-cdn.net/nepal_rudraksh/19_19_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "20 Mukhi Nepal Regular", to: "/buy/20-mukhi-from-nepal-large-i", img: "https://gems.b-cdn.net/nepal_rudraksh/20_20_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "21 Mukhi Nepal Regular", to: "/buy/super-collector-22-mukhi-from-nepal-I", img: "https://gems.b-cdn.net/nepal_rudraksh/21_21_Mukhi_Nepal_Rudraksha.jpg" },
        { label: "Trijuti Nepal Regular", to: "/buy/trijuti-nepal-ii", img: "https://gems.b-cdn.net/nepal_rudraksh/22_Trijuti_Nepal_Rudraksha.jpg" },
        { label: "Gaurishankar 8 Mukhi Nepal Regular - Ganesh Trunk", to: "/buy/gaurishankar-8-mukhi-nepal-regular-ganesh-trunk-", img: "https://gems.b-cdn.net/nepal_rudraksh/23_Gaurishankar_8_Mukhi_Ganesh_Trunk_Rudraksha.jpg" },
        { label: "Ganesh Nepal Regular", to: "/buy/ganesh-rudraksha-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/24_Ganesh_Nepal_Rudraksha.jpg" },
        { label: "Savar Naag Nepal Regular", to: "/buy/savar-naag-rudraksha-from-nepal-clii", img: "https://gems.b-cdn.net/nepal_rudraksh/25_Savar_Naag_Nepal_Rudraksha.jpg" },
        { label: "Garbh Gauri Nepal Regular", to: "/buy/garbh-gauri-from-nepal", img: "https://gems.b-cdn.net/nepal_rudraksh/26_Garbh_Gauri_Nepal_Rudraksha.jpg" },
      ],
    },
    {
      title: "Java (Indonesian) Rudraksha",
      to: "/p/rudraksha-1-mukhi-21-mukhi-java-indonesia",
      img: "https://gems.b-cdn.net/02-java-indonesian-rudraksha.jpg",
      showViewAll: true,
      links: [
        { label: "1 Mukhi Java (Indonesia) Regular", to: "/buy/one-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/01_1_mukhi_java_rudraksha.jpg" },
        { label: "2 Mukhi Java (Indonesia) Regular", to: "/buy/two-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/02_2_mukhi_java_rudraksha.jpg" },
        { label: "3 Mukhi Java (Indonesia) Regular", to: "/buy/three-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/03_3_mukhi_java_rudraksha.jpg" },
        { label: "4 Mukhi Java (Indonesia) Regular", to: "/buy/four-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/04_4_mukhi_java_rudraksha.jpg" },
        { label: "5 Mukhi Java (Indonesia) Regular", to: "/buy/five-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/05_5_mukhi_java_rudraksha.jpg" },
        { label: "6 Mukhi Java (Indonesia) Regular", to: "/buy/six-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/06_6_mukhi_java_rudraksha.jpg" },
        { label: "7 Mukhi Java (Indonesia) Regular", to: "/buy/seven-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/7%20Mukhi%20Java%20Rudraksha.png" },
        { label: "8 Mukhi Java (Indonesia) Regular", to: "/buy/eight-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/08_8_mukhi_java_rudraksha.jpg" },
        { label: "9 Mukhi Java (Indonesia) Regular", to: "/buy/nine-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/09_9_mukhi_java_rudraksha.jpg" },
        { label: "10 Mukhi Java (Indonesia) Regular", to: "/buy/ten-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/10_10_mukhi_java_rudraksha.jpg" },
        { label: "11 Mukhi Java (Indonesia) Regular", to: "/buy/eleven-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/11_11_mukhi_java_rudraksha.jpg" },
        { label: "12 Mukhi Java (Indonesia) Regular", to: "/buy/twelve-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/12_12_mukhi_java_rudraksha.jpg" },
        { label: "13 Mukhi Java (Indonesia) Regular", to: "/buy/thirteen-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/13_13_mukhi_java_rudraksha.jpg" },
        { label: "14 Mukhi Java (Indonesia) Regular", to: "/buy/fourteen-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/14_14_mukhi_java_rudraksha.jpg" },
        { label: "15 Mukhi Java (Indonesia) Regular", to: "/buy/fifteen-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/15_15_mukhi_java_rudraksha.jpg" },
        { label: "16 Mukhi Java (Indonesia) Regular", to: "/buy/sixteen-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/16_16_mukhi_java_rudraksha.jpg" },
        { label: "17 Mukhi Java (Indonesia) Regular", to: "/buy/seventeen-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/17_17_mukhi_java_rudraksha.jpg" },
        { label: "18 Mukhi Java (Indonesia) Regular", to: "/buy/eighteen-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/18_18_mukhi_java_rudraksha.jpg" },
        { label: "19 Mukhi Java (Indonesia) Regular", to: "/buy/nineteen-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/19_19_mukhi_java_rudraksha.jpg" },
        { label: "20 Mukhi Java (Indonesia) Regular", to: "/buy/twenty-mukhi-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/20_20_mukhi_java_rudraksha.jpg" },
        { label: "21 Mukhi Java (Indonesia) Regular", to: "/buy/21-mukhi-from-java-indonesia-xvi", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/21_21_mukhi_java_rudraksha.jpg" },
        { label: "Trijuti Java (Indonesia) Regular", to: "/buy/22-mukhi-javanese-trijuti-i", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/22_trijuti_java_rudraksha.jpg" },
        { label: "Gaurishankar Java (Indonesia) Regular", to: "/buy/gauri-shankar-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/23_gaurishankar_java_rudraksha.jpg" },
        { label: "Ganesh Java (Indonesia) Regular", to: "/buy/ganesh-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/24_ganesh_java_rudraksha.jpg" },
        { label: "Garbh Gauri Java (Indonesia) Regular", to: "/buy/garbh-gauri-rudraksha-java-indonesia", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/25_garbh_gauri_java_rudraksha.jpg" },
        { label: "Rare (21+) Mukhis Regular", to: "/buy/23-mukhi-from-java-iii", img: "https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/26_rare_21_plus_mukhi_java_rudraksha.jpg" },
      ],
    },
    {
      title: "Rudraksha Malas & Kanthas",
      to: "/p/rudraksha-kantha-rudraksha-mala",
      img: "https://gems.b-cdn.net/Malasndkanthas.png",
      showViewAll: true,
      links: [
        { label: "1 Mukhi Rudraksha Mala Regular", to: "/buy/1-mukhi-shivnetra-925-silver-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/01_1_Mukhi_Rudraksha_Mala.jpg" },
        { label: "2 Mukhi Rudraksha Mala Regular", to: "/buy/2-mukhi-rudraksha-and-sandalwood-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/02_2_Mukhi_Rudraksha_Mala.jpg" },
        { label: "3 Mukhi Rudraksha Mala Regular", to: "/buy/3-mukhi-rudraksha-silver-wire-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/03_3_Mukhi_Rudraksha_Mala.jpg" },
        { label: "4 Mukhi Rudraksha Mala Regular", to: "/buy/4-mukhi-rudraksha-and-sandalwood-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/04_4_Mukhi_Rudraksha_Mala.jpg" },
        { label: "5 Mukhi Rudraksha Mala Regular", to: "/buy/premium-5-mukhi-rudraksha-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/05_5_Mukhi_Rudraksha_Mala.jpg" },
        { label: "6 Mukhi Rudraksha Mala Regular", to: "/buy/6-mukhi-rudraksha-silver-wire-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/06_6_Mukhi_Rudraksha_Mala.jpg" },
        { label: "7 Mukhi Rudraksha Mala Regular", to: "/buy/7-mukhi-rudraksha-silver-wire-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/07_7_Mukhi_Rudraksha_Mala.jpg" },
        { label: "8 Mukhi Rudraksha Mala Regular", to: "/buy/8-mukhi-rudraksha-and-sandalwood-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/08_8_Mukhi_Rudraksha_Mala.jpg" },
        { label: "9 Mukhi Rudraksha Mala Regular", to: "/buy/9-mukhi-rudraksha-silver-wire-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/09_9_Mukhi_Rudraksha_Mala.jpg" },
        { label: "10 Mukhi Rudraksha Mala Regular", to: "/buy/10-mukhi-rudraksha-silver-wire-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/10_10_Mukhi_Rudraksha_Mala.jpg" },
        { label: "11 Mukhi Rudraksha Mala Regular", to: "/buy/11-mukhi-rudraksha-silver-wire-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/11_11_Mukhi_Rudraksha_Mala.jpg" },
        { label: "12 Mukhi Rudraksha Mala Regular", to: "/buy/12-mukhi-rudraksha-silver-wire-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/12_12_Mukhi_Rudraksha_Mala.jpg" },
        { label: "13 Mukhi Rudraksha Mala Regular", to: "/buy/13-mukhi-rudraksha-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/13_13_Mukhi_Rudraksha_Mala.jpg" },
        { label: "14 Mukhi Rudraksha Mala Regular", to: "/buy/14-mukhi-rudraksha-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/14_14_Mukhi_Rudraksha_Mala.jpg" },
        { label: "15 Mukhi Rudraksha Mala Regular", to: "/buy/15-mukhi-rudraksha-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/15_15_Mukhi_Rudraksha_Mala.jpg" },
        { label: "16 Mukhi Rudraksha Mala Regular", to: "/buy/16-mukhi-rudraksha-mala", img: "https://gems.b-cdn.net/Rudraksha%20Malas/16_16_Mukhi_Rudraksha_Mala.jpg" },
      ],
    },
    {
      title: "Rudraksha Bracelets",
      to: "/p/rudraksha-bracelets",
      img: "https://gems.b-cdn.net/03-rudraksha-bracelets.jpg",
      showViewAll: true,
      links: [
        { label: "1 Mukhi Rudraksha Bracelets Regular", to: "/buy/1-mukhi-rudraksha-925-silver-cage-design-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/01_1_mukhi_rudraksha_bracelet.jpg" },
        { label: "2 Mukhi Rudraksha Bracelets Regular", to: "/buy/2-mukhi-and-red-sandalwood-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/2%20Mukhi%20Rudraksha%20Bracelet.png" },
        { label: "3 Mukhi Rudraksha Bracelets Regular", to: "/buy/3-mukhi-java-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/3%20Mukhi%20Rudraksha%20Bracelet..png" },
        { label: "4 Mukhi Rudraksha Bracelets Regular", to: "/buy/4-mukhi-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/4%20Mukhi%20Rudraksha%20Bracelet..png" },
        { label: "5 Mukhi Rudraksha Bracelets Regular", to: "/buy/premium-5-mukhi-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/5_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "6 Mukhi Rudraksha Bracelets Regular", to: "/buy/6-mukhi-rudraksha-adjustable-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/6_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "7 Mukhi Rudraksha Bracelets Regular", to: "/buy/7-mukhi-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/7_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "8 Mukhi Rudraksha Bracelets Regular", to: "/buy/8-mukhi-java-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/8_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "9 Mukhi Rudraksha Bracelets Regular", to: "/buy/9-mukhi-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/9_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "10 Mukhi Rudraksha Bracelets Regular", to: "/buy/10-mukhi-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/10_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "11 Mukhi Rudraksha Bracelets Regular", to: "/buy/11-mukhi-rudraksha-silver-plain-caps-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/11_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "12 Mukhi Rudraksha Bracelets Regular", to: "/buy/12-mukhi-rudraksha-adjustable-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/12_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "13 Mukhi Rudraksha Bracelets Regular", to: "/buy/kamadeva-bracelet-in-silver-caps", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/13_Mukhi_Rudraksha_Bracelet.png" },
        { label: "14 Mukhi Rudraksha Bracelets Regular", to: "/buy/14-mukhi-rudraksha-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/14_Mukhi_Rudraksha_Bracelet.jpg" },
        { label: "15 Mukhi Rudraksha Bracelets Regular", to: "/buy/15-mukhi-rudraksha-925-silver-wire-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/15%20Mukhi%20Rudraksha%20Bracelet.png" },
        { label: "16 Mukhi Rudraksha Bracelets Regular", to: "/buy/16-mukhi-rudraksha-925-silver-chakri-bracelet", img: "https://gems.b-cdn.net/Rudraksha%20Bracelets/16mukhi.png" },
      ],
    },
    {
      headerOnly: true,
      links: [
      ],
    },
  ],
}

export const gemstonesDropdown = {
  columns: [
    {
      title: 'Natural Loose Gemstones',
      to: '/p/natural-jyotish-gemstones',
      showViewAll: true,
      img: G['p/natural-jyotish-gemstones'] || G['k/yellow-sapphire-stone'],
      links: [
        { label: 'Yellow Sapphire Stone', to: '/k/yellow-sapphire-stone', img: G['k/yellow-sapphire-stone'] },
        { label: 'Blue Sapphire Stone', to: '/k/blue-sapphire-stone', img: G['k/blue-sapphire-stone'] },
        { label: 'Diamond Stone', to: '/k/diamond-stone', img: G['k/diamond-stone'] },
        { label: 'Emerald Stone', to: '/k/emerald-stone', img: G['k/emerald-stone'] },
        { label: 'Ruby Stone', to: '/k/manik-ruby-stone', img: G['k/manik-ruby-stone'] },
        { label: 'Red Coral (Italy)', to: '/k/red-coral-italy-stone', img: G['k/red-coral-italy-stone'] },
        { label: 'Gomed Stone', to: '/k/hessonite-gomed-garnet-stone', img: G['k/hessonite-gomed-garnet-stone'] },
        { label: 'Natural Basra Pearl Stone', to: '/k/natural-basra-pearl-stone', img: G['k/natural-basra-pearl-stone'] },
        { label: 'Kanak Kheth Cats Eye Stone', to: '/k/cats-eye-kanak-kheth-stone', img: G['k/cats-eye-kanak-kheth-stone'] },
        { label: 'Amethyst Stone', to: '/k/amethyst-stone', img: G['k/amethyst-stone'] },
        { label: 'Opal Stone', to: '/k/opal-stone', img: G['k/opal-stone'] },
        { label: 'Yellow Citrine Stone', to: '/k/yellow-citrine-stone', img: G['k/yellow-citrine-stone'] },
        { label: 'Moonstone', to: '/k/moon-stone', img: G['k/moon-stone'] },
        { label: 'Tiger Eye Stone', to: '/k/tiger-eye-stone', img: G['k/tiger-eye-stone'] },
        { label: 'Red Garnet Stone', to: '/k/red-garnet-stone', img: G['k/red-garnet-stone'] },
        { label: 'Amber Stone', to: '/k/amber-stone', img: G['k/amber-stone'] },
        { label: 'Blue Jade Stone', to: '/k/blue-jade-stone', img: G['k/blue-jade-stone'] },
        { label: 'Green Jade Stone', to: '/k/green-jade-stone', img: G['k/green-jade-stone'] },
        { label: 'Red Carnelian Stone', to: '/k/red-carnelian-stone', img: G['k/red-carnelian-stone'] },
        { label: 'Serpentine Stone', to: '/k/serpentine-stone', img: G['k/serpentine-stone'] },
        { label: 'White Coral Stone', to: '/k/white-coral-stone', img: G['k/white-coral-stone'] },
        { label: 'White Topaz Stone', to: '/k/white-topaz-stone', img: G['k/white-topaz-stone'] },
        { label: 'Red Coral (Japan)', to: '/k/red-coral-japan-stone', img: G['k/red-coral-japan-stone'] },
        { label: 'Black Cats Eye', to: '/k/black-cats-eye-ceylon-stone', img: G['k/black-cats-eye-ceylon-stone'] },
        { label: 'Cats Eye India Stone', to: '/k/cats-eye-india-stone', img: G['k/cats-eye-india-stone'] },
        { label: 'Pink Sapphire Stone', to: '/k/pink-sapphire-stone', img: G['k/pink-sapphire-stone'] },
        { label: 'Purple Sapphire (Khooni Neelam)', to: '/k/purple-sapphire-khooni-neelam', img: G['k/purple-sapphire-khooni-neelam'] },
      ],
    },
  ],
}

export const yantraDropdown = {
  columns: [
    {
      headerOnly: true,
      links: [
        { label: 'Yantra Sheets', to: '/p/yantras', img: 'https://gems.b-cdn.net/yantra%20outer/yantra-sheets-banner.png' },
        { label: 'Siddh Meru Yantras', to: '/p/siddh-meru-yantras', img: 'https://gems.b-cdn.net/siddh%20meru%20yantras/Siddh%20Meru%20Shiva%20Yantra.png' },
        { label: 'Silver Yantras', to: '/k/silver-yantra', img: 'https://gems.b-cdn.net/yantra%20outer/Silver%20Sri%20Yantra%20Plaque%20on%20Red%20Velvet-3.png' },
      ],
    },
  ],
}

export const idolsDropdown = {
  columns: [
    {
      headerOnly: true,
      links: [
        { label: 'Brass Idols', to: '/p/god-statues-and-idols', img: 'https://gems.b-cdn.net/idols/01_Brass_Idols.jpg' },
        { label: 'Bronze Idols', to: '/p/bronze-idols-of-gods-and-goddesses', img: 'https://gems.b-cdn.net/idols/02_Bronze_Idols.jpg' },
        { label: 'Silver Idols', to: '/p/silver-idols-gods-goddesses', img: 'https://gems.b-cdn.net/idols/03_Silver_Idols.jpg' },
      ],
    },
  ],
}

/** Pujas: only the curated list (see curatedPujas.js), split into 3 menu columns of 7. */
const pujaLink = (p) => ({ label: p.name, to: p.to, img: p.img })
export const pujasDropdown = {
  columns: [
    { title: 'Online Puja Services', links: CURATED_PUJAS.slice(0, 7).map(pujaLink) },
    { links: CURATED_PUJAS.slice(7, 14).map(pujaLink) },
    { links: CURATED_PUJAS.slice(14).map(pujaLink) },
  ],
}

export const navLinks = [
  { to: '/rudraksha', label: 'Rudraksha', dropdown: rudrakshaDropdown },
  { to: '/p/natural-jyotish-gemstones', label: 'Gemstones', dropdown: gemstonesDropdown },
  { to: '/idols', label: 'Idols', dropdown: idolsDropdown },
  { to: '/yantra', label: 'Yantras', dropdown: yantraDropdown },
]

export function getAllSubcategoryRoutes() {
  const out = []
  const addLink = (item, parent) => {
    if (!item?.to) return
    out.push({ path: item.to, title: item.label || item.title, img: item.img, parent })
  }
  const walkCol = (col, root) => {
    if (col.title && col.to) addLink({ label: col.title, to: col.to, img: col.img }, root)
    ;(col.links || []).forEach(l => addLink(l, root))
    ;(col.sections || []).forEach(sec => {
      if (sec.title && sec.to) addLink({ label: sec.title, to: sec.to }, root)
      ;(sec.links || []).forEach(l => addLink(l, root))
    })
  }
  navLinks.forEach(nav => {
    ;(nav.dropdown?.columns || []).forEach(col => walkCol(col, { title: nav.label, to: nav.to }))
    if (nav.dropdown?.footerLink) addLink(nav.dropdown.footerLink, { title: nav.label, to: nav.to })
  })
  return out
}

/** L2 cards for main category pages */
export function getMainCategoryCards(key) {
  const map = { rudraksha: rudrakshaDropdown, gemstones: gemstonesDropdown, yantra: yantraDropdown, idols: idolsDropdown, pujas: pujasDropdown }
  const dd = map[key]
  if (!dd) return []
  const cards = []
  dd.columns.forEach(col => {
    if (col.title && col.to) cards.push({ label: col.title, to: col.to, img: col.img })
    else if (col.headerOnly) (col.links || []).forEach(l => cards.push(l))
    ;(col.sections || []).forEach(sec => { if (sec.title && sec.to) cards.push({ label: sec.title, to: sec.to, img: sec.img }) })
  })
  if (dd.footerLink) cards.push(dd.footerLink)
  return cards
}
