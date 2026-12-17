import { seasonForMonth } from '../../utils/seasonUtils'
import { FaSun, FaCloudRain, FaLeaf, FaSnowflake, FaWind } from 'react-icons/fa';

const seasonalData = {
  grishma: {
    name: 'Grishma (Summer)',
    icon: <FaSun className="text-yellow-500" />,
    tips: [
      'Favor cool, light, and liquid foods.',
      'Stay hydrated with water, coconut water, and buttermilk.',
      'Avoid excessive sun exposure during peak hours.',
      'Practice cooling pranayama like Shitali and Shitkari.',
    ],
  },
  varsha: {
    name: 'Varsha (Monsoon)',
    icon: <FaCloudRain className="text-blue-500" />,
    tips: [
      'Eat light, warm, and easily digestible foods.',
      'Avoid leafy greens and raw salads.',
      'Keep your surroundings dry and clean.',
      'Practice yoga to boost immunity and prevent joint pain.',
    ],
  },
  sharad: {
    name: 'Sharad (Autumn)',
    icon: <FaLeaf className="text-orange-500" />,
    tips: [
      'Consume foods that are sweet, bitter, and astringent.',
      'Ghee is highly recommended in this season.',
      'Avoid heavy, oily, and fried foods.',
      'Practice Virechana (purgation) under expert guidance.',
    ],
  },
  hemanta: {
    name: 'Hemanta (Early Winter)',
    icon: <FaSnowflake className="text-cyan-500" />,
    tips: [
      'Favor warm, nourishing, and unctuous foods.',
      'Include healthy fats like ghee, nuts, and seeds.',
      'Regular oil massage (Abhyanga) is beneficial.',
      'Engage in regular physical activity.',
    ],
  },
  shishira: {
    name: 'Shishira (Late Winter)',
    icon: <FaSnowflake className="text-blue-300" />,
    tips: [
      'Continue with the Hemanta regimen.',
      'Protect yourself from the cold and wind.',
      'Include warming spices like ginger, cinnamon, and cloves.',
      'Practice sunbathing to combat the cold.',
    ],
  },
  vasanta: {
    name: 'Vasanta (Spring)',
    icon: <FaWind className="text-green-500" />,
    tips: [
      'Favor light, dry, and easily digestible foods.',
      'Avoid cold, heavy, and sour foods.',
      'Regular exercise is crucial to reduce Kapha.',
      'Panchakarma therapies like Vamana are recommended.',
    ],
  },
};

const SeasonalTips = ({preview = false}) => {
  const seasonInfo = seasonalData[seasonForMonth(new Date().getMonth())]
  return (
    <div className="panel season-panel">
      <div className="flex items-center mb-4">
        {seasonInfo?.icon}
        <h3 className="text-xl font-semibold ml-3">{seasonInfo?.name}</h3>
      </div>
      <ul className="space-y-2">
        {seasonInfo.tips.slice(0,preview ? 2 : undefined).map((tip, index) => (
          <li key={index} className="flex items-start">
            <span className="text-green-500 mr-2">✓</span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SeasonalTips;
