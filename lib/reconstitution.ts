export interface ReconstitutionResult {
  concentrationPerMl: number
  concentrationUnit: string
  volumePerDose: number
  totalDoses: number
  instructions: string
}

export function calculateReconstitution(
  vialAmountMg: number,
  bacteriostaticWaterMl: number,
  desiredDoseMcg: number
): ReconstitutionResult {
  const totalMcg = vialAmountMg * 1000
  const concentrationMcgPerMl = totalMcg / bacteriostaticWaterMl
  const volumePerDose = desiredDoseMcg / concentrationMcgPerMl
  const totalDoses = Math.floor(totalMcg / desiredDoseMcg)

  return {
    concentrationPerMl: concentrationMcgPerMl,
    concentrationUnit: 'mcg/ml',
    volumePerDose: Math.round(volumePerDose * 1000) / 1000,
    totalDoses,
    instructions: `Add ${bacteriostaticWaterMl}ml of bacteriostatic water to the ${vialAmountMg}mg vial. Each ${Math.round(volumePerDose * 1000) / 1000}ml = ${desiredDoseMcg}mcg. This gives you approximately ${totalDoses} doses.`,
  }
}

export function unitConverter(value: number, from: 'mg' | 'mcg', to: 'mg' | 'mcg'): number {
  if (from === to) return value
  if (from === 'mg' && to === 'mcg') return value * 1000
  return value / 1000
}
