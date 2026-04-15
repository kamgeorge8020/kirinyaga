import { createContext, useContext, useState } from 'react'

const LanguageContext = createContext(null)

export const strings = {
  en: {
    appTitle: 'My Coffee',
    home: 'Home', batches: 'Batches', chain: 'Chain', contact: 'Contact',
    estimatedPayout: 'Estimated net payout',
    seasonLabel: 'Estimated net payout — Season 2024',
    pendingStatus: 'PENDING — season in progress',
    yourBuyer: 'Your buyer this season',
    floorPrice: 'Floor price',
    ncePrice: 'NCE market today',
    cherryDelivered: 'Cherry delivered',
    batchesIn: "Batches you're in",
    greenBean: 'Green bean output',
    avgOuturn: 'Avg outurn',
    factoryToday: 'Factory transparency — today',
    monthByMonth: 'Month by month',
    activeBatch: 'Active batch — your coffee right now',
    allBatches: 'All my batches — Season 2024',
    auditChain: 'Blockchain audit chain',
    auditSub: 'Every transaction on your record — permanently recorded, nobody can alter or delete these',
    contactCoop: 'Send SMS to Coop Clerk',
    callCoop: 'Call Coop Clerk',
    deductionRates: 'Deduction rates — publicly visible',
    deductionNote: 'Set by County Govt Officer. Any change is logged permanently. These rates cannot be secretly changed.',
    acknowledge: 'Acknowledge receipt on-chain →',
    // Transparency additions
    inputsTitle: 'Farm inputs transparency',
    inputsDispatched: 'Dispatched by County Govt',
    inputsDistributed: 'Distributed to farmers',
    inputsRemaining: 'Remaining with Coop',
    collectionsToday: 'Cherry collected today',
    openBatches: 'Open batches',
    batchesAtMill: 'Batches at mill',
    totalProcessing: 'Total kg in processing',
    coopSeasonTotal: 'Coop total this season',
    batchesClosedMonth: 'Batches closed this month',
    batchesPurchasedMonth: 'Batches purchased this month',
    monthlyOutput: "Month's green bean output",
  },
  sw: {
    appTitle: 'Kahawa yangu',
    home: 'Nyumbani', batches: 'Mabeseni', chain: 'Mnyororo', contact: 'Wasiliana',
    estimatedPayout: 'Malipo unayotarajiwa',
    seasonLabel: 'Malipo unayotarajiwa — Msimu 2024',
    pendingStatus: 'INASUBIRI — msimu unaendelea',
    yourBuyer: 'Mnunuzi wako msimu huu',
    floorPrice: 'Bei ya chini',
    ncePrice: 'Bei ya soko leo',
    cherryDelivered: 'Kahawa iliyowasilishwa',
    batchesIn: 'Mabeseni uliyopo',
    greenBean: 'Maharagwe ya kijani',
    avgOuturn: 'Uwiano wa wastani',
    factoryToday: 'Uwazi wa kiwanda — leo',
    monthByMonth: 'Mwezi kwa mwezi',
    activeBatch: 'Beseni inayoendelea — kahawa yako sasa hivi',
    allBatches: 'Mabeseni yangu yote — Msimu 2024',
    auditChain: 'Mnyororo wa kuzuia udanganyifu (Blockchain)',
    auditSub: 'Kila muamala kwenye rekodi yako — imerekodiwa milele, hakuna anayeweza kubadilisha au kufuta',
    contactCoop: 'Tuma SMS kwa Karani',
    callCoop: 'Piga simu Karani',
    deductionRates: 'Viwango vya makato — wazi kwa wote',
    deductionNote: 'Imewekwa na Afisa wa Serikali ya Kaunti. Mabadiliko yoyote yanarekodiwa milele. Viwango hivi haviwezi kubadilishwa kwa siri.',
    acknowledge: 'Thibitisha kupokea kwenye mnyororo →',
    // Transparency additions
    inputsTitle: 'Uwazi wa pembejeo za shamba',
    inputsDispatched: 'Zimetumwa na Serikali ya Kaunti',
    inputsDistributed: 'Zimegawanywa kwa wakulima',
    inputsRemaining: 'Zilizobaki kwa Ushirika',
    collectionsToday: 'Kahawa iliyokusanywa leo',
    openBatches: 'Mabeseni wazi',
    batchesAtMill: 'Mabeseni kiwandani',
    totalProcessing: 'Jumla ya kg inayosindikwa',
    coopSeasonTotal: 'Jumla ya Ushirika msimu huu',
    batchesClosedMonth: 'Mabeseni yaliyofungwa mwezi huu',
    batchesPurchasedMonth: 'Mabeseni yaliyonunuliwa mwezi huu',
    monthlyOutput: 'Matokeo ya maharagwe ya kijani mwezi huu',
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en')
  const t = strings[lang]
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}
