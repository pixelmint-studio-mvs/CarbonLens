import type { EnvironmentalIntelligenceProfile } from '../../domain/models/EnvironmentalIntelligence';
import type { NormalizedActivity } from '../../domain/models/NormalizedActivity';
import type { EvidenceBasedRecommendation } from '../../domain/models/Recommendation';

export class RecommendationEngine {
  /**
   * Generates actionable recommendations based on environmental intelligence.
   */
  generateRecommendations(
    profile: EnvironmentalIntelligenceProfile,
    activities: NormalizedActivity[]
  ): EvidenceBasedRecommendation[] {
    const recommendations: EvidenceBasedRecommendation[] = [];

    // Rule 1: Transportation Impact
    if (profile.pillars.absoluteImpact.largestContributor?.category === 'TRANSPORT') {
      const transitActivities = activities.filter(a => a.category === 'TRANSPORT' && a.subcategory.includes('car'));
      const totalCarKm = transitActivities.reduce((sum, a) => sum + (a.standardizedMeasurement || 0), 0);
      
      if (totalCarKm > 100) {
        // Potential: Swap 20% of car km to metro (which has a lower emission factor)
        // Petrol car factor ~ 0.192, Metro factor ~ 0.024
        // Saving = 20% of totalCarKm * (0.192 - 0.024)
        const kmToSwap = totalCarKm * 0.2;
        const estimatedImpact = Math.round(kmToSwap * (0.192 - 0.024));

        recommendations.push({
          id: 'rec_transport_001',
          category: 'TRANSPORT',
          status: 'NEW',
          title: 'Substitute Car Trips with Metro',
          problem: 'Transportation is your highest emissions contributor.',
          evidence: `You logged ${totalCarKm} km of private vehicle travel.`,
          recommendedAction: 'Replace 20% of your private vehicle trips with public transit (Metro) next month.',
          estimatedImpact,
          impactUnit: 'kg CO₂e',
          confidence: 'HIGH',
          generatedAt: new Date()
        });
      }
    }

    // Rule 2: Electricity Usage
    const elecActivities = activities.filter(a => a.category === 'ELECTRICITY');
    const totalElecKwh = elecActivities.reduce((sum, a) => sum + (a.standardizedMeasurement || 0), 0);
    
    // Check if electricity is > 300 kWh/month on average
    if (profile.baseline.monthlyAverageKg > 0) {
        const elecBaseline = profile.baseline.categoryAverages['ELECTRICITY'] || 0;
        // If elec baseline is > 246 kg (approx 300 kWh * 0.82)
        if (elecBaseline > 240) {
            // Potential: 10% reduction through AC optimization
            const estimatedImpact = Math.round(elecBaseline * 0.1);
            
            recommendations.push({
                id: 'rec_elec_001',
                category: 'ELECTRICITY',
                status: 'NEW',
                title: 'Optimize Home AC Temperature',
                problem: 'Your electricity emissions are above average.',
                evidence: `Your historical baseline shows an average of ${elecBaseline} kg CO₂e per month from electricity.`,
                recommendedAction: 'Set your AC to 24°C instead of 22°C to reduce cooling energy by up to 20%.',
                estimatedImpact,
                impactUnit: 'kg CO₂e',
                confidence: 'MEDIUM',
                generatedAt: new Date()
            });
        }
    }

    // Rule 3: Waste/Composting Baseline
    // If no waste activities exist, suggest composting
    const wasteActivities = activities.filter(a => a.category === 'WASTE');
    if (wasteActivities.length === 0) {
        recommendations.push({
            id: 'rec_waste_001',
            category: 'WASTE',
            status: 'NEW',
            title: 'Start Composting Food Waste',
            problem: 'No waste diversion activities detected.',
            evidence: 'You have zero logged activities for waste reduction or composting.',
            recommendedAction: 'Begin a small-scale composting habit to divert organic waste from landfills.',
            estimatedImpact: 30, // Default estimate
            impactUnit: 'kg CO₂e',
            confidence: 'MEDIUM',
            generatedAt: new Date()
        });
    }
    
    // Sort by impact
    return recommendations.sort((a, b) => b.estimatedImpact - a.estimatedImpact);
  }
}

export const recommendationEngine = new RecommendationEngine();
