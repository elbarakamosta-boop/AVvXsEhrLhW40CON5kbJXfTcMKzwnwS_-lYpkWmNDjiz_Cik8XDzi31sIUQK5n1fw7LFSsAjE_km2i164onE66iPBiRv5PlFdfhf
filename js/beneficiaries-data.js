// بيانات المستفيدين
let beneficiariesData = [];

// ألوان للرسم البياني
const chartColors = [
  '#4CAF50', '#2196F3', '#FFC107', '#9C27B0', 
  '#FF5722', '#607D8B', '#795548', '#E91E63',
  '#3F51B5', '#00BCD4', '#8BC34A', '#FF9800',
  '#009688', '#673AB7', '#FF9800', '#3F51B5'
];

// دالة لجلب البيانات من Google Sheets باستخدام JSONP
async function fetchBeneficiariesData() {
  return new Promise((resolve, reject) => {
    try {
      const apiUrl = 'https://script.google.com/macros/s/AKfycby_nb2K4vvKSSGf-rIzoC4piG7rCajELDVAN-CxQQL0FlSBcWwctobNNlH6fRcP9qOo/exec';
      const callbackName = 'jsonp_' + Math.round(Math.random() * 1000000);
      
      // Create script element
      const script = document.createElement('script');
      
      // Define the callback function
      window[callbackName] = function(data) {
        // Clean up
        document.body.removeChild(script);
        delete window[callbackName];
        
        if (data.status === 'success') {
          // Process the data - skip first row (header) and only keep status and children
          const processedData = data.data.slice(1).map(row => ({
            status: (row.rowData[3] || '').trim(),  // الصفة
            children: row.rowData[4] || ''          // عدد الأولاد
          }));
          
          // Update the global beneficiariesData
          beneficiariesData = processedData;
          
          resolve(processedData);
        } else {
          reject(new Error(data.message || 'Failed to fetch data'));
        }
      };
      
      // Set up error handling
      script.onerror = function() {
        document.body.removeChild(script);
        if (window[callbackName]) {
          delete window[callbackName];
        }
        reject(new Error('فشل في تحميل البيانات من الخادم'));
      };
      
      // Set the script source
      script.src = `${apiUrl}?action=getAll&sheet=المعوزين&callback=${callbackName}`;
      
      // Add script to the document
      document.body.appendChild(script);
    } catch (error) {
      console.error('Error in fetchBeneficiariesData:', error);
      reject(error);
    }
  });
}

// معالجة البيانات لحساب عدد كل حالة
function getStatusDistribution(data) {
  const statusCounts = {};
  
  if (!data || data.length === 0) {
    throw new Error('لا توجد بيانات متاحة');
  }
  
  data.forEach(person => {
    // استخراج الحالة من الحقل المخصص أو من الاسم إذا كانت فارغة
    let status = person.status;
    
    // إذا كانت الحالة فارغة، نحاول استخراجها من الاسم
    if (!status && person.name) {
      const parts = person.name.trim().split(' ');
      if (parts.length > 1) {
        status = parts[0];
      }
    }
    
    // تجميع الحالات الفارغة تحت بند "أخرى"
    status = status || "أخرى";
    
    statusCounts[status] = (statusCounts[status] || 0) + 1;
  });
  
  // تحضير التسميات والبيانات مع نقل "أخرى" للنهاية إذا وجدت
  const labels = Object.keys(statusCounts);
  const othersIndex = labels.indexOf("أخرى");
  if (othersIndex > -1) {
    labels.splice(othersIndex, 1);
    labels.push("أخرى");
  }
  
  const dataValues = labels.map(label => statusCounts[label]);
  
  return {
    labels: labels,
    data: dataValues,
    colors: labels.map((_, i) => chartColors[i % chartColors.length])
  };
}

// دالة لتهيئة البيانات
async function initData() {
  try {
    const data = await fetchBeneficiariesData();
    return getStatusDistribution(beneficiariesData);
  } catch (error) {
    console.error('Error initializing data:', error);
    throw new Error('فشل في تحميل بيانات المستفيدين. يرجى تحديث الصفحة والمحاولة مرة أخرى.');
  }
}

// تصدير البيانات للاستخدام في الملفات الأخرى
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { 
    beneficiariesData, 
    getStatusDistribution,
    fetchBeneficiariesData,
    initData
  };
} else {
  window.beneficiariesData = { 
    beneficiariesData, 
    getStatusDistribution,
    fetchBeneficiariesData,
    initData
  };
}
