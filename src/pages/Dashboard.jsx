import { scoreShares } from '../utils/doshaCalculator'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { useDiet } from '../context/DietContext'
import QuickActions from '../components/dashboard/QuickActions'
import SeasonalTips from '../components/dashboard/SeasonalTips'
import RequiredProfileModal from '../components/profile/RequiredProfileModal'

export default function Dashboard() {
  const { user } = useAuth()
  const { profile, profileLoading, profileError, saveProfile, shouldShowRequiredProfileModal,
    assessmentLoading, assessmentError, prakriti, doshaScores } = useUser()
  const { dailyTargets, foodLog, foodLogError, foodLogLoading, loadFoodLog, nutritionSummary } = useDiet()
  const handleRequiredProfileSave = async data => {
    try {
      await saveProfile(data)
      toast.success('Profile saved.')
    } catch {
      toast.error('Couldn’t save your profile. Check your details and try again.')
    }
  }
  const shares = scoreShares(doshaScores)
  return <div className="space-y-6">
      <RequiredProfileModal
        open={shouldShowRequiredProfileModal}
        profile={profile}
        email={user?.email || profile.email}
        saving={profileLoading}
        onSubmit={handleRequiredProfileSave}
      />

    <div className="welcome flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow mb-2">Daily journal</p><h1>Welcome back, {profileLoading || profileError ? user.name : profile.name}</h1></div>
      <Link className="cta" to="/food-database">+ Log food</Link>
    </div>
    {profileError && <button onClick={() => location.reload()}>Profile unavailable. Retry</button>}
    <div className="grid xl:grid-cols-[1.8fr_1fr] gap-6">
      <div className="space-y-6">
        <section className="panel">
          <h2>Today’s nutrition</h2>
          {foodLogLoading ? <p>Loading meals…</p> : foodLogError ?
            <button onClick={() => loadFoodLog()}>Couldn’t load meals. Retry</button> :
            !foodLog.length ? <div className="mt-4 bg-gray-50 rounded-xl p-5">
              <p>What was your first meal today?</p>
              <Link className="inline-block underline mt-3" to="/food-database">Find a dish</Link> · <Link className="underline" to="/diet-chart">Plan ahead</Link>
            </div> :
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
                {['calories','protein','carbohydrates','fats'].map((key,i) =>
                  <div key={key}><p className="text-sm text-gray-600">{i>0 && <span className="inline-block mr-1 rounded-full size-2" style={{background:[null,"#367867","#d09d53","#537a98"][i]}}/>}{['Calories','Protein','Carbs','Fat'][i]}</p>
                  <strong className="text-2xl">{nutritionSummary[key]?.toFixed(1) ?? '—'}</strong> {i ? 'g' : 'kcal'}</div>)}
              </div>
              {nutritionSummary.calories != null && <div className="mb-5">
                <progress className="w-full accent-green-700" max={dailyTargets.calories} value={nutritionSummary.calories}/>
                <p className="text-sm text-gray-600">{Math.round(nutritionSummary.calories*100/dailyTargets.calories)}% of the {dailyTargets.calories} kcal general reference</p>
              </div>}
              {['protein','carbohydrates','fats'].every(k=>nutritionSummary[k]!=null) &&
                <div aria-label="Macronutrient amounts by weight" className="flex rounded-full overflow-hidden mb-4">
                  {['protein','carbohydrates','fats'].map((k,i)=><span key={k} style={{flex:nutritionSummary[k],background:['#367867','#d09d53','#537a98'][i]}} className="h-2"/>)}
                </div>}
              {foodLog.slice(0,3).map(item => <div key={item.id} className="flex justify-between border-t border-gray-100 py-3">
                <span>{item.dishName}</span><span>{item.quantity ? item.quantity+' g' : '—'}</span>
              </div>)}
              <Link className="text-green-700 underline" to="/track-history">All meals</Link>
            </>}
          <p className="mt-5 text-sm text-gray-500">Water and exercise aren’t tracked.</p>
        </section>
        <section className="panel constitution">
          <p className="eyebrow">Your Prakriti</p>
          {assessmentLoading ? <p>Checking your assessment…</p> : assessmentError ?
            <button onClick={() => location.reload()}>Assessment unavailable. Retry</button> :
            <>
              <h2 className="my-3">{prakriti || 'Discover your Ayurvedic constitution'}</h2>
              {prakriti ? Object.entries(doshaScores).map(([name,value],i) =>
                <div key={name} className="grid grid-cols-[60px_1fr_90px] gap-3 items-center mb-4 capitalize">
                  {name}<div className={shares ? "bg-gray-100 rounded-full" : ""}><div className="h-2 rounded-full"
                    style={{background:['#467a81','#c6893b','#65865a'][i],width:(shares?.[name] ?? 0)+'%'}}/></div>
                  <span className="text-right text-sm">{value} pts {shares && "· "+shares[name]+"%"}</span>
                </div>) : <p className="mb-4">Answer a few questions about your everyday habits and preferences.</p>}
              <Link to="/questionnaire" className="text-green-700 font-medium underline">{prakriti ? 'View history or reassess' : 'Start assessment'}</Link>
            </>}
        </section>
      </div>
      <div className="space-y-6">
        <QuickActions/>
        <Link className="block" to="/seasonal-tips"><SeasonalTips preview/><span className="inline-block mt-2 text-green-700 underline">All seasonal tips</span></Link>
      </div>
    </div>
  </div>
}
