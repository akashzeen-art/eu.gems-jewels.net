/** Card images for the Java (Indonesian) Rudraksha page, from the CDN (gems.b-cdn.net). Keyed by product slug. */
export const JAVA_RUDRAKSHA_PARENT_SLUG = 'p/rudraksha-1-mukhi-21-mukhi-java-indonesia'

export const JAVA_RUDRAKSHA_CHILD_IMAGES = {
  'buy/one-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/01_1_mukhi_java_rudraksha.jpg',
  'buy/two-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/02_2_mukhi_java_rudraksha.jpg',
  'buy/three-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/03_3_mukhi_java_rudraksha.jpg',
  'buy/four-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/04_4_mukhi_java_rudraksha.jpg',
  'buy/five-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/05_5_mukhi_java_rudraksha.jpg',
  'buy/six-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/06_6_mukhi_java_rudraksha.jpg',
  'buy/seven-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/7%20Mukhi%20Java%20Rudraksha.png',
  'buy/eight-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/08_8_mukhi_java_rudraksha.jpg',
  'buy/nine-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/09_9_mukhi_java_rudraksha.jpg',
  'buy/ten-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/10_10_mukhi_java_rudraksha.jpg',
  'buy/eleven-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/11_11_mukhi_java_rudraksha.jpg',
  'buy/twelve-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/12_12_mukhi_java_rudraksha.jpg',
  'buy/thirteen-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/13_13_mukhi_java_rudraksha.jpg',
  'buy/fourteen-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/14_14_mukhi_java_rudraksha.jpg',
  'buy/fifteen-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/15_15_mukhi_java_rudraksha.jpg',
  'buy/sixteen-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/16_16_mukhi_java_rudraksha.jpg',
  'buy/seventeen-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/17_17_mukhi_java_rudraksha.jpg',
  'buy/eighteen-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/18_18_mukhi_java_rudraksha.jpg',
  'buy/nineteen-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/19_19_mukhi_java_rudraksha.jpg',
  'buy/twenty-mukhi-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/20_20_mukhi_java_rudraksha.jpg',
  'buy/21-mukhi-from-java-indonesia-xvi': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/21_21_mukhi_java_rudraksha.jpg',
  'buy/22-mukhi-javanese-trijuti-i': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/22_trijuti_java_rudraksha.jpg',
  'buy/gauri-shankar-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/23_gaurishankar_java_rudraksha.jpg',
  'buy/ganesh-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/24_ganesh_java_rudraksha.jpg',
  'buy/garbh-gauri-rudraksha-java-indonesia': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/25_garbh_gauri_java_rudraksha.jpg',
  'buy/23-mukhi-from-java-iii': 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/26_rare_21_plus_mukhi_java_rudraksha.jpg',
}

/** Set each Java (Indonesian) Rudraksha card's image from the CDN map. */
export function mapJavaRudrakshaChildImages(children = [], pageSlug = '') {
  const parent = String(pageSlug || '').replace(/^\//, '')
  if (parent !== JAVA_RUDRAKSHA_PARENT_SLUG) return children || []
  return (children || []).map((child) => {
    const slug = String(child.slug || child.to || '')
      .replace(/^\//, '')
      .trim()
    const img = JAVA_RUDRAKSHA_CHILD_IMAGES[slug]
    if (!img) return child
    return { ...child, img, image: img }
  })
}
