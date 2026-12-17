/* DG317 "Sales Race" board - hand-checked numbers (no free live feed exists for automaker sales).
   Refresh once a month after automakers report (U.S. ~1st-5th, China ~1st, quarterlies ~2nd of Jan/Apr/Jul/Oct).
   Headlines under the board update by themselves (update-series robot). */
window.DG_SALES = {
  updated: "2026-12-16",
  global: {
    title: "🌍 World's biggest automakers - 2025 full year",
    note: "Toyota #1 for the 6th straight year. BYD passed Ford - the first Chinese automaker in the global top six.",
    rows: [
      ["Toyota (incl. Lexus, Daihatsu, Hino)", 11.32, "+4.7%", "TM"],
      ["Volkswagen Group", 8.98, "-0.5%", "VWAGY"],
      ["Hyundai Motor Group (Hyundai, Kia, Genesis)", 7.28, "+0.6%", "HYMTF"],
      ["General Motors", 6.18, "+3.0%", "GM"],
      ["Stellantis", 5.48, "+1.3%", "STLA"],
      ["BYD", 4.60, "", "BYDDY"]
    ],
    unit: "million vehicles",
    src: [["CarNewsChina", "https://carnewschina.com/2026/02/26/three-chinese-automakers-enter-global-top-10-as-2025-sales-rankings-finalized/"],
          ["ChinaEVHome", "https://chinaevhome.com/2026/02/12/byd-overtakes-ford-in-2025-global-sales-ranks-sixth-among-automakers/"]]
  },
  us: {
    title: "🇺🇸 U.S. sales race - Q3 2026 (Jul-Sep) · every automaker",
    note: "GM still #1, but Toyota cut the gap to 37,751. Ford held #3 over Hyundai Group by under 1,200 vehicles.",
    rows: [
      ["General Motors", 670974, "-5.5%", "GM"],
      ["Toyota Motor (Toyota + Lexus)", 633223, "+0.6%", "TM"],
      ["Ford (light-duty)", 507395, "-6.6%", "F"],
      ["Hyundai Motor Group (Hyundai, Kia, Genesis)", 506200, "+5.4%", "HYMTF"]
    ],
    unit: "vehicles",
    src: [["CBT News", "https://www.cbtnews.com/gm-keeps-u-s-sales-crown/"],
          ["Ford Authority", "https://fordauthority.com/2026/10/ford-gets-third-place-narrowly-holds-off-hyundai-in-q3-2026-sales/"]]
  },
  month: {
    title: "📅 Latest month - November 2026",
    items: [
      "🇺🇸 U.S. new-vehicle sales about <b>1.19 million</b>, down 8% from a year ago (2 fewer selling days). Selling pace: <b>15.79 million</b> a year (SAAR). Average price a November record <b>$47,154</b>, average payment <b>$840</b>.",
      "🇺🇸 Monthly reporters: Toyota Motor <b>195,508</b> (-8.1%) · Ford brand <b>142,473</b> (-8.8%) · Honda brand <b>97,156</b> (+6.1%) · Kia record <b>72,727</b> (+1%) · Hyundai <b>66,226</b> (-11%) · Subaru <b>52,293</b> (+0.4%) · Mazda <b>27,676</b> (-16%). GM, Stellantis, Nissan and VW only report every quarter.",
      "🔋 Hybrids were <b>18.3%</b> of U.S. sales, EVs <b>6.7%</b>.",
      "🇨🇳 China EV makers: <b>BYD 493,087</b> · Geely 220,992 · Leapmotor 111,823 (record) · Xpeng 60,041 (record)."
    ],
    src: [["CarPro", "https://www.carpro.com/blog/november-2026-national-auto-sales"],
          ["CBT News / NADA", "https://www.cbtnews.com/nov-auto-sales-15-7-m-saar/"],
          ["CarNewsChina", "https://carnewschina.com/2026/12/01/china-ev-sales-in-november-byd-493087-geely-220992-leapmotor-111823-xpeng-60041/"]]
  },
  /* 🥧 Dashboard pie - U.S. sales SHARE for one quarter. (Q4 2026 numbers come out the first days of January 2027.)
     The Sales Race page also uses this list to show EVERY automaker in the U.S. race, not just the top 4. Put in the units each quarter; the page works out the %.
     Everyone not listed goes in "Others". Colors stay with the brand. */
  share: {
    title: "Q3 2026",
    rows: [
      ["GM", 670413, "#ff6600", "GM"], ["Toyota", 633223, "#ffd2a8", "TM"], ["Ford", 507395, "#c2410c", "F"],
      ["Hyundai/Kia", 506200, "#fbbf24", "HYMTF"], ["Honda", 392341, "#7c2d12", "HMC"], ["Stellantis", 324774, "#ea580c", "STLA"],
      ["Nissan", 226474, "#b45309", "NSANY"], ["Subaru", 168538, "#fdba74", "FUJHY"], ["Tesla", 144300, "#9ca3af", "TSLA"],
      ["VW Group", 134591, "#d1d5db", "VWAGY"], ["Mazda", 108434, "#e5e7eb", "MZDAY"], ["BMW", 106999, "#6b7280", "BMWYY"],
      ["Mercedes", 85800, "#fde68a", "MBGYY"],
      ["Others", 23766 + 21204 + 18543 + 18284 + 2160 + 1900 + 355 + 140 + 110, "#374151"]   // Volvo, JLR, Mitsubishi, Rivian, Polestar, INEOS, Geely, Aston, Ferrari
    ],
    note: "Some automakers (Tesla, Mercedes) don't report U.S. numbers - those are estimates.",
    src: [["GoodCarBadCar Q3 2026", "https://www.goodcarbadcar.net/2026-us-auto-sales-figures-by-manufacturer-automaker-rankings/"]]
  }
};
