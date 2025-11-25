import { useState, useEffect} from 'react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const workloadLevels = [
  { value: 'light', label: '軽い', color: '#10b981', description: 'ルーチン作業、負担が少ない' },
  { value: 'normal', label: '普通', color: '#3b82f6', description: '通常の業務負荷' },
  { value: 'heavy', label: '重い', color: '#f59e0b', description: '集中力・判断力が必要' },
  { value: 'very_heavy', label: '非常に重い', color: '#ef4444', description: '高度なスキル・責任が必要' }
]

const collaborationTypes = [
  { value: 'solo', label: '一人作業', icon: '👤' },
  { value: 'team', label: 'チーム作業', icon: '👥' },
  { value: 'external', label: '外部協働', icon: '🤝' },
  { value: 'meeting', label: '会議・打合せ', icon: '💬' }
]

const frequencies = [
  '毎日', '週2-3回', '週1回', '月2-3回', '月1回', '不定期', '初回・単発'
]

// HTML要素をPDFに変換する関数（日本語対応）
async function generatePDFFromHTML(element, filename) {
  try {
    // HTML要素を画像化
    const canvas = await html2canvas(element, {
      scale: 2, // 高解像度
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    })
    
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })
    
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = pageWidth - 20 // 余白10mm x 2
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    
    let heightLeft = imgHeight
    let position = 10
    
    // 最初のページ
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight)
    heightLeft -= (pageHeight - 20)
    
    // 複数ページに分割
    while (heightLeft > 0) {
      position = heightLeft - imgHeight + 10
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight)
      heightLeft -= (pageHeight - 20)
    }
    
    pdf.save(filename)
    return true
  } catch (error) {
    console.error('PDF生成エラー:', error)
    return false
  }
}

// CSV生成関数
function generateCSV(userData, userName) {
  const headers = ['日付', 'ユーザー名', '業務内容', '作業時間(h)', '負荷', '協働形態', '頻度', '記録日時']
  const rows = []
  
  userData.forEach(record => {
    record.tasks.forEach(task => {
      const workload = workloadLevels.find(w => w.value === task.workload)?.label || task.workload
      const collab = collaborationTypes.find(c => c.value === task.collaboration)?.label || task.collaboration
      
      rows.push([
        record.date,
        userName,
        `"${task.task.replace(/"/g, '""')}"`, // CSVエスケープ
        task.timeSpent,
        workload,
        collab,
        task.frequency,
        new Date(task.timestamp).toLocaleString('ja-JP')
      ])
    })
  })
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n')
  
  // BOM付きUTF-8で出力（Excel対応）
  return '\uFEFF' + csvContent
}

// タスク入力フォームコンポーネント
function TaskInputForm({ onSubmit, onCancel, selectedDate }) {
  const [taskData, setTaskData] = useState({
    task: '',
    timeSpent: '',
    workload: 'normal',
    collaboration: 'solo',
    frequency: '不定期'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!taskData.task.trim() || !taskData.timeSpent) {
      alert('業務内容と作業時間を入力してください')
      return
    }
    onSubmit(taskData)
    setTaskData({
      task: '',
      timeSpent: '',
      workload: 'normal',
      collaboration: 'solo',
      frequency: '不定期'
    })
  }

  const styles = {
    form: {
      background: '#f8fafc',
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '24px'
    },
    inputGroup: {
      marginBottom: '16px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '8px'
    },
    input: {
      width: '100%',
      padding: '12px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '14px',
      boxSizing: 'border-box'
    },
    select: {
      width: '100%',
      padding: '12px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '14px',
      cursor: 'pointer',
      boxSizing: 'border-box'
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      marginTop: '24px'
    },
    button: {
      flex: 1,
      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      color: 'white',
      border: 'none',
      padding: '14px',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer'
    },
    cancelButton: {
      flex: 1,
      background: '#f3f4f6',
      color: '#374151',
      border: '2px solid #e5e7eb',
      padding: '14px',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer'
    }
  }

  return (
    <form style={styles.form} onSubmit={handleSubmit}>
      <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>
        業務記録入力 ({selectedDate})
      </h3>

      <div style={styles.inputGroup}>
        <label style={styles.label}>業務内容</label>
        <input
          style={styles.input}
          type="text"
          placeholder="例：顧客対応、資料作成、会議など"
          value={taskData.task}
          onChange={(e) => setTaskData({...taskData, task: e.target.value})}
        />
      </div>

      <div style={styles.inputGroup}>
        <label style={styles.label}>作業時間（時間）</label>
        <input
          style={styles.input}
          type="number"
          step="0.5"
          min="0.5"
          placeholder="0.5"
          value={taskData.timeSpent}
          onChange={(e) => setTaskData({...taskData, timeSpent: e.target.value})}
        />
      </div>

      <div style={styles.inputGroup}>
        <label style={styles.label}>業務負荷</label>
        <select
          style={styles.select}
          value={taskData.workload}
          onChange={(e) => setTaskData({...taskData, workload: e.target.value})}
        >
          {workloadLevels.map(level => (
            <option key={level.value} value={level.value}>
              {level.label} - {level.description}
            </option>
          ))}
        </select>
      </div>

      <div style={styles.inputGroup}>
        <label style={styles.label}>協働形態</label>
        <select
          style={styles.select}
          value={taskData.collaboration}
          onChange={(e) => setTaskData({...taskData, collaboration: e.target.value})}
        >
          {collaborationTypes.map(type => (
            <option key={type.value} value={type.value}>
              {type.icon} {type.label}
            </option>
          ))}
        </select>
      </div>

      <div style={styles.inputGroup}>
        <label style={styles.label}>実施頻度</label>
        <select
          style={styles.select}
          value={taskData.frequency}
          onChange={(e) => setTaskData({...taskData, frequency: e.target.value})}
        >
          {frequencies.map(freq => (
            <option key={freq} value={freq}>{freq}</option>
          ))}
        </select>
      </div>

      <div style={styles.buttonGroup}>
        <button type="submit" style={styles.button}>
          業務を追加
        </button>
        {onCancel && (
          <button type="button" style={styles.cancelButton} onClick={onCancel}>
            キャンセル
          </button>
        )}
      </div>
    </form>
  )
}

export default function App() {
  const [currentStep, setCurrentStep] = useState('userSelect')
  const [currentUser, setCurrentUser] = useState('')
  const [userList, setUserList] = useState([])
  const [newUserName, setNewUserName] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [dailyTasks, setDailyTasks] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [filterStartDate, setFilterStartDate] = useState('')
  const [filterEndDate, setFilterEndDate] = useState('')

  const GOOGLE_APPS_SCRIPT_URL = process.env.REACT_APP_GOOGLE_APPS_SCRIPT_URL || ''

  useEffect(() => {
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    setSelectedDate(todayStr)
    
    const savedUsers = localStorage.getItem('jobAnalysisUsers')
    if (savedUsers) {
      setUserList(JSON.parse(savedUsers))
    }
  }, [])

  const addUser = () => {
    if (!newUserName.trim() || userList.includes(newUserName.trim())) {
      setError('有効なユーザー名を入力してください（重複不可）')
      return
    }
    
    const updatedUsers = [...userList, newUserName.trim()]
    setUserList(updatedUsers)
    localStorage.setItem('jobAnalysisUsers', JSON.stringify(updatedUsers))
    setNewUserName('')
    setError(null)
    setSuccess('ユーザーを追加しました')
  }

  const deleteUser = (userName) => {
    if (!window.confirm(`${userName}を削除しますか？（記録データも削除されます）`)) {
      return
    }
    
    const updatedUsers = userList.filter(u => u !== userName)
    setUserList(updatedUsers)
    localStorage.setItem('jobAnalysisUsers', JSON.stringify(updatedUsers))
    localStorage.removeItem(`jobAnalysisRecords_${userName}`)
    setSuccess('ユーザーを削除しました')
  }

  const selectUser = (userName) => {
    setCurrentUser(userName)
    setCurrentStep('home')
  }

  const getUserData = () => {
    const saved = localStorage.getItem(`jobAnalysisRecords_${currentUser}`)
    return saved ? JSON.parse(saved) : []
  }

  const saveUserData = (records) => {
    localStorage.setItem(`jobAnalysisRecords_${currentUser}`, JSON.stringify(records))
  }

  const getFilteredData = () => {
    let data = getUserData()
    
    if (filterStartDate || filterEndDate) {
      data = data.filter(record => {
        const recordDate = new Date(record.date)
        const start = filterStartDate ? new Date(filterStartDate) : null
        const end = filterEndDate ? new Date(filterEndDate) : null
        
        if (start && recordDate < start) return false
        if (end && recordDate > end) return false
        return true
      })
    }
    
    return data
  }

  const startDailyRecord = () => {
    setCurrentStep('record')
    setDailyTasks([])
  }

  const addTask = (taskData) => {
    const newTask = {
      id: Date.now(),
      task: taskData.task,
      timeSpent: parseFloat(taskData.timeSpent),
      workload: taskData.workload,
      collaboration: taskData.collaboration,
      frequency: taskData.frequency,
      timestamp: new Date().toISOString()
    }
    
    setDailyTasks(prev => [...prev, newTask])
    setError(null)
    setSuccess('業務を追加しました')
  }

  const deleteTask = (taskId) => {
    setDailyTasks(prev => prev.filter(task => task.id !== taskId))
    setSuccess('業務を削除しました')
  }

  const completeRecord = async () => {
    if (dailyTasks.length === 0) {
      setError('最低1つの業務を記録してください')
      return
    }

    setIsSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      const recordData = {
        date: selectedDate,
        userName: currentUser,
        tasks: dailyTasks,
        totalTasks: dailyTasks.length,
        totalTime: dailyTasks.reduce((sum, task) => sum + task.timeSpent, 0),
        submittedAt: new Date().toISOString()
      }

      const existingRecords = getUserData()
      
      // 同じ日付の記録があれば統合
      const sameDateIndex = existingRecords.findIndex(r => r.date === selectedDate)
      if (sameDateIndex >= 0) {
        // 既存の記録に追加
        existingRecords[sameDateIndex].tasks = [
          ...existingRecords[sameDateIndex].tasks,
          ...dailyTasks
        ]
        existingRecords[sameDateIndex].totalTasks += dailyTasks.length
        existingRecords[sameDateIndex].totalTime += recordData.totalTime
        existingRecords[sameDateIndex].submittedAt = new Date().toISOString()
      } else {
        // 新規記録として追加
        existingRecords.unshift(recordData)
      }
      
      // 最新100件保持
      const newRecords = existingRecords.slice(0, 100)
      saveUserData(newRecords)

      // Google Sheetsに送信
      if (GOOGLE_APPS_SCRIPT_URL && !GOOGLE_APPS_SCRIPT_URL.includes('YOUR_SCRIPT_ID')) {
        try {
          await fetch(GOOGLE_APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'saveRecord',
              data: recordData
            })
          })
          setSuccess('データをスプレッドシートに保存しました')
        } catch (fetchError) {
          console.error('スプレッドシート送信エラー:', fetchError)
          setSuccess('ローカルに保存されました（スプレッドシート送信エラー）')
        }
      } else {
        setSuccess('データを保存しました')
      }

      setCurrentStep('complete')
    } catch (err) {
      setError('データの保存に失敗しました: ' + err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const deleteRecord = (date) => {
    if (!window.confirm(`${date}の記録を削除しますか？`)) {
      return
    }
    
    const existingRecords = getUserData()
    const newRecords = existingRecords.filter(r => r.date !== date)
    saveUserData(newRecords)
    setSuccess('記録を削除しました')
  }

  const exportToPDF = async () => {
    try {
      const data = getFilteredData()
      if (data.length === 0) {
        setError('出力するデータがありません')
        return
      }
      
      // PDF用のプレビュー要素を作成
      const pdfElement = document.getElementById('pdf-preview')
      if (!pdfElement) {
        setError('PDF生成用の要素が見つかりません')
        return
      }
      
      // 一時的に表示
      pdfElement.style.display = 'block'
      
      const filename = `業務日誌_${currentUser}_${new Date().toISOString().split('T')[0]}.pdf`
      const success = await generatePDFFromHTML(pdfElement, filename)
      
      // 非表示に戻す
      pdfElement.style.display = 'none'
      
      if (success) {
        setSuccess('PDFをダウンロードしました')
      } else {
        setError('PDF生成に失敗しました')
      }
    } catch (err) {
      setError('PDF生成に失敗しました: ' + err.message)
    }
  }

  const exportToCSV = () => {
    try {
      const data = getFilteredData()
      if (data.length === 0) {
        setError('出力するデータがありません')
        return
      }
      
      const csvContent = generateCSV(data, currentUser)
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `業務日誌_${currentUser}_${new Date().toISOString().split('T')[0]}.csv`
      link.click()
      setSuccess('CSVをダウンロードしました')
    } catch (err) {
      setError('CSV生成に失敗しました: ' + err.message)
    }
  }

  const resetToHome = () => {
    setCurrentStep('home')
    setDailyTasks([])
    setError(null)
    setSuccess(null)
  }

  const goToMyPage = () => {
    setCurrentStep('mypage')
    setFilterStartDate('')
    setFilterEndDate('')
  }

  const logout = () => {
    setCurrentUser('')
    setCurrentStep('userSelect')
    setDailyTasks([])
    setError(null)
    setSuccess(null)
  }

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 50%, #581c87 100%)',
      padding: '16px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    card: {
      maxWidth: '1000px',
      margin: '0 auto',
      background: 'rgba(255, 255, 255, 0.95)',
      borderRadius: '20px',
      padding: '32px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      minHeight: 'calc(100vh - 32px)'
    },
    header: {
      textAlign: 'center',
      marginBottom: '32px'
    },
    userHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '32px',
      padding: '16px',
      background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
      borderRadius: '12px'
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#1e40af',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '16px',
      color: '#64748b',
      marginBottom: '24px'
    },
    button: {
      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      color: 'white',
      border: 'none',
      padding: '16px 32px',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
      display: 'inline-block'
    },
    secondaryButton: {
      background: '#f3f4f6',
      color: '#374151',
      border: '2px solid #e5e7eb',
      padding: '12px 24px',
      borderRadius: '12px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer'
    },
    dangerButton: {
      background: '#fee2e2',
      color: '#dc2626',
      border: '2px solid #fecaca',
      padding: '8px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer'
    },
    userCard: {
      background: '#f8fafc',
      border: '2px solid #e2e8f0',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '16px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '32px'
    },
    statCard: {
      background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
      padding: '24px',
      borderRadius: '12px',
      textAlign: 'center',
      border: '2px solid #bfdbfe'
    },
    statValue: {
      fontSize: '32px',
      fontWeight: 'bold',
      color: '#1e40af',
      marginBottom: '8px'
    },
    statLabel: {
      fontSize: '14px',
      color: '#64748b',
      fontWeight: '500'
    },
    taskCard: {
      background: '#ffffff',
      border: '2px solid #e5e7eb',
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '12px'
    },
    input: {
      width: '100%',
      padding: '12px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '14px',
      boxSizing: 'border-box'
    },
    alert: {
      padding: '16px',
      borderRadius: '8px',
      marginBottom: '16px',
      fontSize: '14px'
    },
    errorAlert: {
      background: '#fee2e2',
      color: '#dc2626',
      border: '2px solid #fecaca'
    },
    successAlert: {
      background: '#d1fae5',
      color: '#065f46',
      border: '2px solid #a7f3d0'
    },
    filterSection: {
      background: '#f8fafc',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '24px'
    },
    exportButtons: {
      display: 'flex',
      gap: '12px',
      marginTop: '16px'
    }
  }

  // マイページビュー
  function MyPageView() {
    const userData = getFilteredData()
    
    if (userData.length === 0) {
      return (
        <div>
          <div style={styles.header}>
            <h1 style={styles.title}>マイページ</h1>
            <p style={styles.subtitle}>まだ記録がありません</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <button style={styles.secondaryButton} onClick={resetToHome}>
              ホームに戻る
            </button>
          </div>
        </div>
      )
    }

    const totalRecords = userData.length
    const totalTasks = userData.reduce((sum, record) => sum + record.totalTasks, 0)
    const totalTime = userData.reduce((sum, record) => sum + record.totalTime, 0)

    // 負荷別統計
    const workloadStats = {}
    workloadLevels.forEach(level => {
      workloadStats[level.value] = {
        count: 0,
        time: 0,
        color: level.color
      }
    })

    userData.forEach(record => {
      record.tasks.forEach(task => {
        if (workloadStats[task.workload]) {
          workloadStats[task.workload].count++
          workloadStats[task.workload].time += task.timeSpent
        }
      })
    })

    return (
      <div>
        {/* PDF用の隠しプレビュー */}
        <div 
          id="pdf-preview" 
          style={{ 
            display: 'none',
            position: 'absolute',
            left: '-9999px',
            width: '210mm',
            padding: '20mm',
            backgroundColor: '#ffffff',
            fontFamily: 'system-ui, -apple-system, sans-serif'
          }}
        >
          <div style={{ marginBottom: '20px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e40af', marginBottom: '10px' }}>
              業務日誌レポート
            </h1>
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '5px' }}>
              担当者: {currentUser}
            </div>
            {(filterStartDate || filterEndDate) && (
              <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '5px' }}>
                期間: {filterStartDate || '指定なし'} ～ {filterEndDate || '指定なし'}
              </div>
            )}
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              出力日: {new Date().toLocaleDateString('ja-JP')}
            </div>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '10px',
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f0f9ff',
            borderRadius: '8px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e40af' }}>
                {totalRecords}日
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>記録日数</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e40af' }}>
                {totalTasks}件
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>総業務数</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e40af' }}>
                {totalTime.toFixed(1)}h
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>総作業時間</div>
            </div>
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px', marginTop: '20px' }}>
            業務記録詳細
          </h2>
          
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            fontSize: '11px',
            marginBottom: '20px'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#3b82f6', color: 'white' }}>
                <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #ddd' }}>日付</th>
                <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #ddd' }}>業務内容</th>
                <th style={{ padding: '8px', textAlign: 'center', border: '1px solid #ddd' }}>時間</th>
                <th style={{ padding: '8px', textAlign: 'center', border: '1px solid #ddd' }}>負荷</th>
                <th style={{ padding: '8px', textAlign: 'center', border: '1px solid #ddd' }}>形態</th>
                <th style={{ padding: '8px', textAlign: 'center', border: '1px solid #ddd' }}>頻度</th>
              </tr>
            </thead>
            <tbody>
              {userData.map((record, recordIndex) => 
                record.tasks.map((task, taskIndex) => (
                  <tr key={`${recordIndex}-${taskIndex}`} style={{ 
                    backgroundColor: recordIndex % 2 === 0 ? '#ffffff' : '#f8fafc' 
                  }}>
                    <td style={{ padding: '6px', border: '1px solid #ddd' }}>{record.date}</td>
                    <td style={{ padding: '6px', border: '1px solid #ddd' }}>{task.task}</td>
                    <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'center' }}>
                      {task.timeSpent}h
                    </td>
                    <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'center' }}>
                      {workloadLevels.find(w => w.value === task.workload)?.label}
                    </td>
                    <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'center' }}>
                      {collaborationTypes.find(c => c.value === task.collaboration)?.label}
                    </td>
                    <td style={{ padding: '6px', border: '1px solid #ddd', textAlign: 'center' }}>
                      {task.frequency}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div style={{ 
            marginTop: '30px',
            paddingTop: '15px',
            borderTop: '2px solid #e5e7eb',
            fontSize: '10px',
            color: '#64748b',
            textAlign: 'center'
          }}>
            職務分析Bot v2.0 - 自動生成レポート
          </div>
        </div>

        <div style={styles.header}>
          <h1 style={styles.title}>マイページ</h1>
          <p style={styles.subtitle}>{currentUser}さんの業務統計</p>
        </div>

        {/* フィルターセクション */}
        <div style={styles.filterSection}>
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>
            期間フィルター
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>開始日</label>
              <input
                type="date"
                style={styles.input}
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>終了日</label>
              <input
                type="date"
                style={styles.input}
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
              />
            </div>
          </div>
          <button
            style={styles.secondaryButton}
            onClick={() => {
              setFilterStartDate('')
              setFilterEndDate('')
            }}
          >
            フィルターをクリア
          </button>
        </div>

        {/* エクスポートボタン */}
        <div style={styles.exportButtons}>
          <button
            style={{...styles.button, flex: 1}}
            onClick={exportToPDF}
          >
            📄 PDFで出力
          </button>
          <button
            style={{...styles.button, flex: 1}}
            onClick={exportToCSV}
          >
            📊 CSVで出力
          </button>
        </div>

        {/* 統計サマリー */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{totalRecords}</div>
            <div style={styles.statLabel}>記録日数</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{totalTasks}</div>
            <div style={styles.statLabel}>総業務数</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{totalTime.toFixed(1)}h</div>
            <div style={styles.statLabel}>総作業時間</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{(totalTime / totalRecords).toFixed(1)}h</div>
            <div style={styles.statLabel}>1日平均時間</div>
          </div>
        </div>

        {/* 負荷別統計 */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
            業務負荷の内訳
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            {workloadLevels.map(level => {
              const stat = workloadStats[level.value]
              const percentage = totalTasks > 0 ? ((stat.count / totalTasks) * 100).toFixed(1) : 0
              
              return (
                <div
                  key={level.value}
                  style={{
                    background: '#ffffff',
                    border: `2px solid ${level.color}`,
                    borderRadius: '8px',
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <strong style={{ color: level.color }}>{level.label}</strong>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      {stat.count}件 ({percentage}%) / {stat.time.toFixed(1)}時間
                    </div>
                  </div>
                  <div
                    style={{
                      width: '80px',
                      height: '8px',
                      background: '#e5e7eb',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        width: `${percentage}%`,
                        height: '100%',
                        background: level.color
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 記録履歴 */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
            記録履歴 ({userData.length}件)
          </h3>
          {userData.map((record, index) => (
            <div key={index} style={styles.taskCard}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <div>
                  <strong style={{ color: '#1e40af', fontSize: '16px' }}>{record.date}</strong>
                  <span style={{ color: '#64748b', marginLeft: '12px', fontSize: '14px' }}>
                    {record.totalTasks}件 / {record.totalTime.toFixed(1)}時間
                  </span>
                </div>
                <button
                  style={styles.dangerButton}
                  onClick={() => deleteRecord(record.date)}
                >
                  削除
                </button>
              </div>
              
              <div style={{ fontSize: '14px' }}>
                {record.tasks.map((task, taskIndex) => (
                  <div
                    key={taskIndex}
                    style={{
                      padding: '8px',
                      background: '#f8fafc',
                      borderRadius: '6px',
                      marginBottom: '8px',
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr 1fr 1fr',
                      gap: '8px',
                      alignItems: 'center'
                    }}
                  >
                    <span style={{ fontWeight: '500' }}>{task.task}</span>
                    <span style={{ color: '#64748b' }}>{task.timeSpent}h</span>
                    <span style={{ color: '#64748b' }}>
                      {workloadLevels.find(w => w.value === task.workload)?.label}
                    </span>
                    <span style={{ color: '#64748b' }}>
                      {collaborationTypes.find(c => c.value === task.collaboration)?.icon}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <button style={styles.secondaryButton} onClick={resetToHome}>
            ホームに戻る
          </button>
        </div>
      </div>
    )
  }

  // メインレンダリング
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {currentUser && currentStep !== 'userSelect' && (
          <div style={styles.userHeader}>
            <div>
              <strong style={{ fontSize: '18px', color: '#1e40af' }}>{currentUser}</strong>
              <div style={{ fontSize: '14px', color: '#64748b' }}>
                {new Date().toLocaleDateString('ja-JP')}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button style={styles.secondaryButton} onClick={goToMyPage}>
                マイページ
              </button>
              <button style={{...styles.secondaryButton, color: '#dc2626'}} onClick={logout}>
                ログアウト
              </button>
            </div>
          </div>
        )}

        {error && (
          <div style={{...styles.alert, ...styles.errorAlert}}>
            {error}
          </div>
        )}

        {success && (
          <div style={{...styles.alert, ...styles.successAlert}}>
            {success}
          </div>
        )}

        {currentStep === 'userSelect' && (
          <div>
            <div style={styles.header}>
              <h1 style={styles.title}>職務分析Bot v2.0</h1>
              <p style={styles.subtitle}>ユーザーを選択してください</p>
            </div>

            <div style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
                既存ユーザー
              </h3>
              {userList.length === 0 ? (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '32px' }}>
                  まだユーザーが登録されていません
                </p>
              ) : (
                userList.map((user, index) => {
                  const userData = (() => {
                    const saved = localStorage.getItem(`jobAnalysisRecords_${user}`)
                    return saved ? JSON.parse(saved) : []
                  })()
                  
                  return (
                    <div
                      key={index}
                      style={styles.userCard}
                      onMouseOver={(e) => {
                        e.currentTarget.style.borderColor = '#3b82f6'
                        e.currentTarget.style.background = '#f0f9ff'
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.borderColor = '#e2e8f0'
                        e.currentTarget.style.background = '#f8fafc'
                      }}
                    >
                      <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => selectUser(user)}>
                        <strong style={{ fontSize: '16px' }}>{user}</strong>
                        <div style={{ fontSize: '14px', color: '#64748b' }}>
                          記録数: {userData.length}日
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          style={styles.dangerButton}
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteUser(user)
                          }}
                        >
                          削除
                        </button>
                        <div style={{ color: '#3b82f6', fontSize: '18px', cursor: 'pointer' }} onClick={() => selectUser(user)}>
                          →
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
                新規ユーザー追加
              </h3>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'end' }}>
                <div style={{ flex: 1 }}>
                  <input
                    style={styles.input}
                    type="text"
                    placeholder="ユーザー名を入力"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addUser()}
                  />
                </div>
                <button style={styles.button} onClick={addUser}>
                  追加
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === 'home' && (
          <div>
            <div style={styles.header}>
              <h1 style={styles.title}>業務記録</h1>
              <p style={styles.subtitle}>日々の業務を記録して生産性を可視化しましょう</p>
            </div>

            <div style={styles.statsGrid}>
              {(() => {
                const userData = getUserData()
                const totalTime = userData.reduce((sum, record) => sum + record.totalTime, 0)
                const avgTime = userData.length > 0 ? totalTime / userData.length : 0
                
                return (
                  <>
                    <div style={styles.statCard}>
                      <div style={styles.statValue}>{userData.length}</div>
                      <div style={styles.statLabel}>記録継続日数</div>
                    </div>
                    <div style={styles.statCard}>
                      <div style={styles.statValue}>
                        {userData.reduce((sum, record) => sum + record.totalTasks, 0)}
                      </div>
                      <div style={styles.statLabel}>総業務記録数</div>
                    </div>
                    <div style={styles.statCard}>
                      <div style={styles.statValue}>
                        {totalTime.toFixed(1)}h
                      </div>
                      <div style={styles.statLabel}>総作業時間</div>
                    </div>
                    <div style={styles.statCard}>
                      <div style={styles.statValue}>
                        {avgTime.toFixed(1)}h
                      </div>
                      <div style={styles.statLabel}>1日平均時間</div>
                    </div>
                  </>
                )
              })()}
            </div>

            <div style={{ textAlign: 'center' }}>
              <button style={styles.button} onClick={startDailyRecord}>
                業務を記録する
              </button>
            </div>
          </div>
        )}

        {currentStep === 'record' && (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>
                記録日
              </label>
              <input
                type="date"
                style={{...styles.input, maxWidth: '300px'}}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            {dailyTasks.length > 0 && (
              <div style={{ marginBottom: '32px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
                  記録済み業務 ({dailyTasks.length}件 / {dailyTasks.reduce((sum, t) => sum + t.timeSpent, 0).toFixed(1)}時間)
                </h3>
                {dailyTasks.map((task) => (
                  <div key={task.id} style={styles.taskCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                      <div style={{ fontWeight: 'bold', flex: 1 }}>{task.task}</div>
                      <button
                        style={styles.dangerButton}
                        onClick={() => deleteTask(task.id)}
                      >
                        削除
                      </button>
                    </div>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                      gap: '8px',
                      fontSize: '14px',
                      color: '#64748b'
                    }}>
                      <span>時間: {task.timeSpent}h</span>
                      <span>負荷: {workloadLevels.find(w => w.value === task.workload)?.label}</span>
                      <span>形態: {collaborationTypes.find(c => c.value === task.collaboration)?.label}</span>
                      <span>頻度: {task.frequency}</span>
                    </div>
                  </div>
                ))}
                
                <div style={{ marginTop: '16px', textAlign: 'center' }}>
                  <button
                    style={{...styles.button, opacity: isSubmitting ? 0.6 : 1}}
                    onClick={completeRecord}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? '保存中...' : '記録を完了する'}
                  </button>
                </div>
              </div>
            )}

            <TaskInputForm onSubmit={addTask} onCancel={resetToHome} selectedDate={selectedDate} />

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <button style={styles.secondaryButton} onClick={resetToHome}>
                ホームに戻る
              </button>
            </div>
          </div>
        )}

        {currentStep === 'complete' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '24px' }}>✅</div>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#059669' }}>
              記録完了！
            </h2>
            <p style={{ fontSize: '16px', color: '#64748b', marginBottom: '32px' }}>
              {selectedDate}の業務記録が保存されました
            </p>

            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{dailyTasks.length}</div>
                <div style={styles.statLabel}>記録した業務数</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>
                  {dailyTasks.reduce((sum, task) => sum + task.timeSpent, 0).toFixed(1)}h
                </div>
                <div style={styles.statLabel}>総作業時間</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
              <button style={styles.button} onClick={resetToHome}>
                ホームに戻る
              </button>
              <button style={styles.secondaryButton} onClick={goToMyPage}>
                マイページを見る
              </button>
            </div>
          </div>
        )}

        {currentStep === 'mypage' && <MyPageView />}
      </div>
    </div>
  )
}
