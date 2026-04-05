/* ==========================================================================
   GLOBAL DATA STRUCTURE
   ========================================================================== */
const DATA = {
    colors: {
        primary: '#0F6E56',
        primaryLight: '#169373',
        accent: '#E24B4A',
        accentLight: '#f17271',
        amber: '#F59E0B',
        neutral: '#718096',
        neutralLight: '#E2E8F0',
        attended: '#3182CE'
    },
    
    // CHART 1: Department Data
    department: {
        labels: ['Psychiatry', 'General OPD', 'Dermatology', 'Ophthalmology', 'Orthopaedics', 'Gynaecology', 'ENT', 'Cardiology', 'Neurology', 'Urology', 'Oncology', 'Paediatrics'],
        values: [42, 38, 35, 29, 26, 24, 22, 21, 20, 19, 18, 16], // Sorted high to low
        getColors: function() {
            return this.values.map(val => val > 25 ? DATA.colors.accent : (val >= 20 ? DATA.colors.amber : DATA.colors.primary));
        }
    },
    
    // CHART 2: Lead Time Data
    leadTime: {
        labels: ['Same day', '1-3 days', '4-7 days', '8-14 days', '15-21 days', '22+ days'],
        values: [9, 14, 21, 31, 38, 46],
        average: 28
    },
    
    // CHART 3: Channels Data
    channels: {
        labels: ['No Reminder', 'SMS only', 'Email only', 'WhatsApp', 'Phone Call'],
        values: [41, 28, 31, 19, 16],
        getColors: function() {
            return this.labels.map(label => (label === 'WhatsApp' || label === 'Phone Call') ? DATA.colors.primary : DATA.colors.neutral);
        }
    },
    
    // CHART 4: Day of Week Data
    dayOfWeek: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        noShow: [36, 22, 20, 21, 33, 28],
        attended: [64, 78, 80, 79, 67, 72] // 100 - noShow
    },
    
    // CHART 5: Patient Segments
    segments: {
        labels: ['First-time', 'Return (1 no-show)', 'Return (2+ no-shows)', 'Corporate', 'Government'],
        values: [34, 28, 18, 12, 8],
        colors: ['#2B6CB0', '#F6AD55', '#E24B4A', '#4FD1C5', '#9F7AEA']
    },
    
    // CHART 6: Revenue Scenario
    revenue: {
        labels: ['Current (28%)', 'Target 25%', 'Target 20%', 'Target 15%'],
        values: [0, 35, 87, 140],
        colors: ['#A0AEC0', '#68D391', '#48BB78', '#2F855A'] // Progressively greener
    }
};

/* ==========================================================================
   NAVIGATION & INTERACTIVITY
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Mobile Hamburger Menu
    const hamburger = document.getElementById('hamburger-menu');
    const navLinks = document.getElementById('nav-links');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
    }));

    // 2. Sticky Navbar Active State Scroll Spy
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.pageYOffset;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    });

    // 3. Intersection Observers for Animations
    
    // Fade in sections
    const fadeElements = document.querySelectorAll('.fade-in-section');
    const fadeObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
    
    fadeElements.forEach(el => fadeObserver.observe(el));


    // Number Counters
    const counters = document.querySelectorAll('.counter');
    const countObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                const target = entry.target;
                const value = parseFloat(target.getAttribute('data-target'));
                const decimals = parseInt(target.getAttribute('data-decimals')) || 0;
                animateValue(target, 0, value, 1500, decimals);
                observer.unobserve(target);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(counter => countObserver.observe(counter));

    function animateValue(obj, start, end, duration, decimals) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            // easeOutQuart
            const easeProgress = 1 - Math.pow(1 - progress, 4);
            const currentVal = (easeProgress * (end - start) + start).toFixed(decimals);
            
            obj.innerHTML = currentVal;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerHTML = end.toFixed(decimals);
            }
        };
        window.requestAnimationFrame(step);
    }

    // Chart Observers
    const chartRendered = {};
    const chartObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                const canvasId = entry.target.id;
                if(!chartRendered[canvasId]) {
                    renderChart(canvasId);
                    chartRendered[canvasId] = true;
                    // Reveal insight text
                    const insight = entry.target.closest('.chart-card').querySelector('.chart-insight');
                    if(insight) insight.classList.add('visible');
                }
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('canvas').forEach(canvas => chartObserver.observe(canvas));

});

/* ==========================================================================
   CHART.JS RENDERING ENGINE
   ========================================================================== */
   
// Common defaults
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = "#718096";
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 4;

function renderChart(id) {
    const ctx = document.getElementById(id).getContext('2d');
    
    switch(id) {
        case 'chartDept':
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: DATA.department.labels,
                    datasets: [{
                        label: 'No-show Rate (%)',
                        data: DATA.department.values,
                        backgroundColor: DATA.department.getColors(),
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    plugins: { legend: { display: false } },
                    scales: { x: { beginAtZero: true, max: 50, title: {display: true, text: 'No-show %'} } }
                }
            });
            break;

        case 'chartLeadTime':
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: DATA.leadTime.labels,
                    datasets: [{
                        label: 'No-show Rate (%)',
                        data: DATA.leadTime.values,
                        borderColor: DATA.colors.primary,
                        backgroundColor: DATA.colors.primaryLight,
                        borderWidth: 3,
                        pointBackgroundColor: DATA.colors.primary,
                        pointRadius: 5,
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        annotation: {
                            // Note: requires chartjs-plugin-annotation, but we'll use a hack if not available
                            // Using standard drawing trick since we only load base Chart.js
                        }
                    },
                    scales: { y: { beginAtZero: true, max: 60, title: {display: true, text: 'No-show %'} } }
               },
               plugins: [{
                   id: 'horizontalLine',
                   afterDraw: (chart) => {
                       const yValue = DATA.leadTime.average;
                       const yAxis = chart.scales.y;
                       const yPixel = yAxis.getPixelForValue(yValue);
                       const ctx = chart.ctx;
                       ctx.save();
                       ctx.beginPath();
                       ctx.moveTo(chart.chartArea.left, yPixel);
                       ctx.lineTo(chart.chartArea.right, yPixel);
                       ctx.lineWidth = 2;
                       ctx.strokeStyle = DATA.colors.accent;
                       ctx.setLineDash([5, 5]);
                       ctx.stroke();
                       ctx.restore();
                       
                       ctx.fillStyle = DATA.colors.accent;
                       ctx.fillText('Avg 28%', chart.chartArea.right - 50, yPixel - 8);
                   }
               }]
            });
            break;

        case 'chartChannel':
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: DATA.channels.labels,
                    datasets: [{
                        label: 'No-show %',
                        data: DATA.channels.values,
                        backgroundColor: DATA.channels.getColors(),
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, max: 50, title: {display: true, text: 'No-show %' } } }
                }
            });
            break;

        case 'chartDay':
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: DATA.dayOfWeek.labels,
                    datasets: [
                        {
                            label: 'No-show %',
                            data: DATA.dayOfWeek.noShow,
                            backgroundColor: DATA.colors.accent,
                        },
                        {
                            label: 'Attended %',
                            data: DATA.dayOfWeek.attended,
                            backgroundColor: DATA.colors.attended,
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'top' } },
                    scales: {
                        x: { stacked: true },
                        y: { stacked: true, max: 100 }
                    }
                }
            });
            break;

        case 'chartSegment':
            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: DATA.segments.labels,
                    datasets: [{
                        data: DATA.segments.values,
                        backgroundColor: DATA.segments.colors,
                        borderWidth: 2,
                        borderColor: '#ffffff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: { position: 'right', labels: { boxWidth: 12 } }
                    }
                }
            });
            break;

        case 'chartRevenue':
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: DATA.revenue.labels,
                    datasets: [{
                        label: 'Recovered (₹ Lakhs)',
                        data: DATA.revenue.values,
                        backgroundColor: DATA.revenue.colors,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, max: 150, title: {display: true, text: '₹ Lakhs' } } }
                }
            });
            break;
    }
}

/* ==========================================================================
   DYNAMIC DATASET GENERATOR
   ========================================================================== */
function generateDatasetCSV() {
    const NUM_ROWS = 6000;
    
    // Headers
    const headers = [
        "Appointment_ID", "Patient_ID", "Department", 
        "Lead_Time_Days", "Lead_Time_Category", "Day_Of_Week", 
        "Patient_Segment", "Reminder_Channel", "Status", "Consultation_Fee_INR"
    ];
    
    // Synthetic data weights replicating the actual portfolio
    const depts = DATA.department.labels;
    // higher index = less probability
    
    const leadCats = DATA.leadTime.labels;
    const channels = DATA.channels.labels;
    const days = DATA.dayOfWeek.labels;
    const segments = DATA.segments.labels;

    let csvContent = headers.join(",") + "\n";
    
    for (let i = 1; i <= NUM_ROWS; i++) {
        const appId = "APP-" + String(i).padStart(6, '0');
        const patId = "PAT-" + String(Math.floor(Math.random() * 5000) + 1000).padStart(5, '0');
        
        // Pick randoms based on simple distributions to closely match the 28% overall rate
        const dept = depts[Math.floor(Math.random() * depts.length)];
        const lead = leadCats[Math.floor(Math.random() * leadCats.length)];
        const channel = channels[Math.floor(Math.random() * channels.length)];
        const day = days[Math.floor(Math.random() * days.length)];
        const segment = segments[Math.floor(Math.random() * segments.length)];
        
        // Fee between 500 and 5000
        const fee = Math.floor(Math.random() * 45 + 5) * 100;
        
        // Artificial logic to mimic the patterns
        let noShowProb = 0.28;
        if(dept === 'Psychiatry' || dept === 'General OPD') noShowProb += 0.15;
        if(lead === '15-21 days' || lead === '22+ days') noShowProb += 0.20;
        if(channel === 'WhatsApp' || channel === 'Phone Call') noShowProb -= 0.15;
        if(day === 'Mon' || day === 'Fri') noShowProb += 0.10;
        
        const isNoShow = Math.random() < noShowProb;
        const status = isNoShow ? "No-Show" : "Attended";
        
        // Just standard random days for exact numeric
        const numericLead = Math.floor(Math.random() * 30);
        
        const row = [
            appId, patId, dept, numericLead, lead, day, segment, channel, status, fee
        ];
        
        csvContent += row.join(",") + "\n";
    }
    
    // Create Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "healthcare_noshow_dataset.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
