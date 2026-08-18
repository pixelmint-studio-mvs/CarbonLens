import type { Recommendation } from '../types/recommendation';

export const mockRecommendations: Recommendation[] = [
  {
    id: 'rec_001',
    title: 'Replace 2 weekly car trips with public transport',
    description:
      'Your commute data suggests two of your weekly car trips could be replaced with metro or bus routes. This is the single highest-impact action available to you right now.',
    category: 'transport',
    estimatedImpact: 120,
    difficulty: 'easy',
    timeframe: 'This week',
    status: 'new',
    tags: ['high-impact', 'commute', 'public-transport'],
  },
  {
    id: 'rec_002',
    title: 'Switch to LED lighting throughout your home',
    description:
      'Replacing remaining incandescent or CFL bulbs with LEDs can reduce lighting energy consumption by up to 75%.',
    category: 'energy',
    estimatedImpact: 45,
    difficulty: 'easy',
    timeframe: 'This month',
    status: 'new',
    tags: ['home', 'lighting', 'one-time'],
  },
  {
    id: 'rec_003',
    title: 'Start composting food waste',
    description:
      'Composting diverts organic waste from landfills where it produces methane. Even small-scale composting can significantly reduce waste emissions.',
    category: 'waste',
    estimatedImpact: 30,
    difficulty: 'medium',
    timeframe: 'This month',
    status: 'new',
    tags: ['waste-reduction', 'composting'],
  },
  {
    id: 'rec_004',
    title: 'Optimize home AC temperature',
    description:
      'Setting your air conditioning to 24°C instead of 22°C can reduce cooling energy by up to 20% while maintaining comfort.',
    category: 'energy',
    estimatedImpact: 55,
    difficulty: 'easy',
    timeframe: 'Ongoing',
    status: 'in_progress',
    tags: ['cooling', 'habit', 'energy-saving'],
  },
  {
    id: 'rec_005',
    title: 'Carpool for office commute',
    description:
      'Sharing your commute with one colleague can halve your per-person transport emissions for that trip.',
    category: 'transport',
    estimatedImpact: 95,
    difficulty: 'medium',
    timeframe: 'This week',
    status: 'new',
    tags: ['commute', 'carpool', 'social'],
  },
];
