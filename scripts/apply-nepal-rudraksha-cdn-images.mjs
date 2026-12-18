/**
 * Point every Nepal Rudraksha entry in rudrakshaRegularMap.js at the
 * gems.b-cdn.net images (by 01–26 prefix). Safe to re-run.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(__dirname, '../src/data/rudrakshaRegularMap.js')

const BASE = 'https://gems.b-cdn.net/nepal_rudraksh/'
const NAMES = {
  '01': '01_1_Mukhi_Half_Moon',
  '02': '02_2_Mukhi_Nepal_Rudraksha',
  '03': '03_3_Mukhi_Nepal_Rudraksha',
  '04': '04_4_Mukhi_Nepal_Rudraksha',
  '05': '05_5_Mukhi_Nepal_Rudraksha',
  '06': '06_6_Mukhi_Nepal_Rudraksha',
  '07': '07_7_Mukhi_Nepal_Rudraksha',
  '08': '08_8_Mukhi_Nepal_Rudraksha',
  '09': '09_9_Mukhi_Nepal_Rudraksha',
  '10': '10_10_Mukhi_Nepal_Rudraksha',
  '11': '11_11_Mukhi_Nepal_Rudraksha',
  '12': '12_12_Mukhi_Nepal_Rudraksha',
  '13': '13_13_Mukhi_Nepal_Rudraksha',
  '14': '14_14_Mukhi_Nepal_Rudraksha',
  '15': '15_15_Mukhi_Nepal_Rudraksha',
  '16': '16_16_Mukhi_Nepal_Rudraksha',
  '17': '17_17_Mukhi_Nepal_Rudraksha',
  '18': '18_18_Mukhi_Nepal_Rudraksha',
  '19': '19_19_Mukhi_Nepal_Rudraksha',
  '20': '20_20_Mukhi_Nepal_Rudraksha',
  '21': '21_21_Mukhi_Nepal_Rudraksha',
  '22': '22_Trijuti_Nepal_Rudraksha',
  '23': '23_Gaurishankar_8_Mukhi_Ganesh_Trunk_Rudraksha',
  '24': '24_Ganesh_Nepal_Rudraksha',
  '25': '25_Savar_Naag_Nepal_Rudraksha',
  '26': '26_Garbh_Gauri_Nepal_Rudraksha',
}

let src = fs.readFileSync(file, 'utf8')
let count = 0
src = src.replace(/\/image\/nepal_rudraksh\/(\d{2})-[^"]+\.jpg/g, (_, n) => {
  const name = NAMES[n]
  if (!name) return _
  count++
  return `${BASE}${name}.jpg`
})
fs.writeFileSync(file, src)
console.log(`replaced ${count} image paths`)
