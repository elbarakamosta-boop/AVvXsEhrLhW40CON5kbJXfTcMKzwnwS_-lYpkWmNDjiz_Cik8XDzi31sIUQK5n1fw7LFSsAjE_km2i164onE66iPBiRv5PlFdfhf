// data.js
async function fetchData() {
  try {
    const response = await fetch('https://script.google.com/macros/s/AKfycbwffrSOuMBi9p8VyE2V75INnXJUIFmD4As2KL4hc-LTtc8UvDs6u9d3B_lSVGIUoXsOVA/exec');
    const jsonData = await response.json();
    
    if (jsonData.status !== 'success') {
      throw new Error('فشل في جلب البيانات');
    }
    
    // معالجة البيانات
    const months = [];
    const visitsData = [];
    
    // أخذ آخر 6 سجلات
    const lastSixMonths = jsonData.data.slice(-6);
    
    lastSixMonths.forEach(item => {
      const month = item['الشهر '].trim();
      const visits = parseInt(item['\nعدد الزيارات']) || 0;
      
      months.push(month);
      visitsData.push(visits);
    });
    
    // حساب الإحصائيات
    const totalVisits = visitsData.reduce((a, b) => a + b, 0);
    const newVisitsThisMonth = visitsData[visitsData.length - 1] || 0;
    const avgDailyVisits = Math.round(totalVisits / 30);
    
    // حساب التغييرات
    const calculateChange = (current, previous) => {
      if (previous === 0) return { value: 0, direction: 'up' };
      const change = Math.round(((current - previous) / previous) * 100);
      return {
        value: Math.abs(change),
        direction: change >= 0 ? 'up' : 'down'
      };
    };
    
    // حساب التغييرات الفعلية
    const totalVisitsChange = visitsData.length >= 2 
      ? calculateChange(visitsData[visitsData.length - 1], visitsData[visitsData.length - 2])
      : { value: 0, direction: 'up' };
      
    const newVisitsChange = visitsData.length >= 2 
      ? calculateChange(visitsData[visitsData.length - 1], visitsData[visitsData.length - 2])
      : { value: 0, direction: 'up' };
      
    const avgVisitsChange = visitsData.length >= 2
      ? calculateChange(
          Math.round(visitsData[visitsData.length - 1] / 30),
          Math.round(visitsData[visitsData.length - 2] / 30)
        )
      : { value: 0, direction: 'up' };
    
    // إرجاع البيانات المعالجة
    return {
      months,
      visitsData,
      stats: {
        totalVisits,
        newVisitsThisMonth,
        avgDailyVisits,
        changes: {
          totalVisits: totalVisitsChange.value,
          totalVisitsDirection: totalVisitsChange.direction,
          newVisits: newVisitsChange.value,
          newVisitsDirection: newVisitsChange.direction,
          avgVisits: avgVisitsChange.value,
          avgVisitsDirection: avgVisitsChange.direction
        }
      }
    };
  } catch (error) {
    console.error('حدث خطأ في جلب البيانات:', error);
    return getDefaultData();
  }
}

function getDefaultData() {
  return {
    months: ['--', '--', '--', '--', '--', '--'],
    visitsData: [0, 0, 0, 0, 0, 0],
    stats: {
      totalVisits: '--',
      newVisitsThisMonth: '--',
      avgDailyVisits: '--',
      changes: {
        totalVisits: '--',
        totalVisitsDirection: 'up',
        newVisits: '--',
        newVisitsDirection: 'up',
        avgVisits: '--',
        avgVisitsDirection: 'up'
      }
    }
  };
}

// تصدير الدالة للاستخدام في الملفات الأخرى
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { fetchData, getDefaultData };
} else {
  window.statsData = { fetchData, getDefaultData };
}