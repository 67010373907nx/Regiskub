// ---------- วันที่ เวลา ----------
function updateDateTime() {
    const dt = new Date();
    const days = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัส", "ศุกร์", "เสาร์"];
    const dayName = days[dt.getDay()];
    const dateStr = dt.toLocaleDateString('th-TH');
    const timeStr = dt.toLocaleTimeString('th-TH');
    document.getElementById("datetime").textContent = `${dayName}, ${dateStr} ${timeStr}`;
}
setInterval(updateDateTime, 1000);
updateDateTime();

// ---------- คิวลงทะเบียน ----------
const form = document.getElementById("studentForm");
const scheduleDiv = document.getElementById("schedule");
const scheduleContainer = document.getElementById("scheduleContainer");

const scheduleTable = {
    "วันจันทร์": { "08:30 – 12:00": ["มนุษยศาสตร์และสังคมศาสตร์", "วิทยาศาสตร์", "วิศวกรรมศาสตร์"], "13:00 – 16:30": ["พยาบาลศาสตร์", "ศึกษาศาสตร์", "เภสัชศาสตร์"] },
    "วันอังคาร": { "08:30 – 12:00": ["เทคโนโลยี", "การบัญชีและการจัดการ", "การท่องเที่ยวและการโรงแรม"], "13:00 – 16:30": ["สถาปัตยกรรมศาสตร์ ผังเมืองและนฤมิตศิลป์", "วิทยาการสารสนเทศ", "การเมืองการปกครอง"] },
    "วันพุธ": { "08:30 – 12:00": ["สาธารณสุขศาสตร์", "แพทยศาสตร์", "สิ่งแวดล้อมและทรัพยากรศาสตร์"], "13:00 – 16:30": ["ดุริยางคศิลป์", "สัตวแพทยศาสตร์", "นิติศาสตร์", "ศิลปกรรมศาสตร์และวัฒนธรรมศาสตร์"] },
    "วันพฤหัส": { "08:30 – 16:30": ["วิชาเลือกเสรีเต็มวัน"] },
    "วันศุกร์": { "08:30 – 16:30": ["วิชาเลือกเสรีเต็มวัน"] }
};

form.addEventListener("submit", function(event) {
    event.preventDefault();
    const faculty = document.getElementById("faculty").value;
    let result = "";
    for (const day in scheduleTable) {
        const times = scheduleTable[day];
        for (const time in times) {
            if (times[time].includes(faculty)) {
                result += `<p>${day} ${time} → ${faculty}</p>`;
            }
        }
    }
    scheduleDiv.innerHTML = result || "<p>ไม่มีคิวลงทะเบียนสำหรับคณะนี้</p>";
    scheduleContainer.style.display = "block";
    
    // เลื่อนหน้าจอลงมาที่ส่วนของตารางคิวและวิชา
    scheduleContainer.scrollIntoView({ behavior: 'smooth' });
});

// ---------- ระบบวิชา ----------
const addBtn = document.getElementById("addCourse");
const courseInput = document.getElementById("courseCode");
const courseListDiv = document.getElementById("courseList");
const selectedList = document.getElementById("selectedList");
const totalCreditSpan = document.getElementById("totalCredit");
const confirmBtn = document.getElementById("confirmCourses");
const resetBtn = document.getElementById("resetCourses");
const resetCourseInputBtn = document.getElementById("resetCourseInput");
const registrationMsg = document.getElementById("registrationMsg");

let courses = {};
let totalCredit = 0;
let selectedCourseOrder = [];

// เพิ่มวิชา
addBtn.addEventListener("click", function() {
    const code = courseInput.value.trim();
    if (code.length !== 7) {
        alert("กรอกรหัสวิชา 7 หลักเท่านั้น!");
        return;
    }
    if (courses[code]) {
        alert("เพิ่มรหัสวิชานี้แล้ว");
        return;
    }
    const credit = Math.floor(Math.random() * 3) + 1;
    const students = Math.floor(Math.random() * 51) + 50;
    courses[code] = { credit, students };
    renderCourses();
    courseInput.value = "";
    renderSelectedCourses();
});

// แสดงวิชาใน checkbox + สถานะ
function renderCourses() {
    courseListDiv.innerHTML = "";
    for (const code in courses) {
        const course = courses[code];
        const item = document.createElement("div");
        item.classList.add("course-item");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = code;
        checkbox.checked = selectedCourseOrder.includes(code);
        checkbox.disabled = (course.students >= 100 || (totalCredit + course.credit > 25 && !checkbox.checked));
        checkbox.dataset.code = code;
        checkbox.addEventListener("change", handleSelect);

        const label = document.createElement("label");
        label.htmlFor = code;
        label.textContent = `${code} (${course.credit} หน่วยกิต) `;

        const statusBox = document.createElement("span");
        statusBox.classList.add("status-box");
        if (course.students >= 100) {
            statusBox.textContent = `${course.students}/100 - ไม่ว่าง`;
            statusBox.classList.add("red");
        } else {
            statusBox.textContent = `${course.students}/100 - ว่าง`;
            statusBox.classList.add("green");
        }

        item.appendChild(checkbox);
        item.appendChild(label);
        item.appendChild(statusBox);
        courseListDiv.appendChild(item);
    }
}

// แสดงวิชาที่เลือก + ปุ่มลบ (เรียงตามลำดับการเลือก)
function renderSelectedCourses() {
    selectedList.innerHTML = "";
    selectedCourseOrder.forEach(c => {
        const li = document.createElement("li");
        li.textContent = `${c} (${courses[c].credit} หน่วยกิต) ✅`;

        const delBtn = document.createElement("button");
        delBtn.textContent = "❌ ลบ";
        delBtn.style.marginLeft = "10px";
        delBtn.addEventListener("click", () => {
            const check = document.getElementById(c);
            if (check) check.checked = false;

            const index = selectedCourseOrder.indexOf(c);
            if (index > -1) {
                selectedCourseOrder.splice(index, 1);
            }

            totalCredit -= courses[c].credit;
            totalCreditSpan.textContent = totalCredit;
            renderSelectedCourses();
            renderCourses();
        });

        li.appendChild(delBtn);
        selectedList.appendChild(li);
    });
}

// เลือกวิชา
function handleSelect(event) {
    const code = event.target.dataset.code;
    const course = courses[code];
    if (event.target.checked) {
        if (totalCredit + course.credit > 25) {
            alert("หน่วยกิตเต็มแล้ว!");
            event.target.checked = false;
            return;
        }
        totalCredit += course.credit;
        if (!selectedCourseOrder.includes(code)) {
            selectedCourseOrder.push(code);
        }
    } else {
        totalCredit -= course.credit;
        const index = selectedCourseOrder.indexOf(code);
        if (index > -1) {
            selectedCourseOrder.splice(index, 1);
        }
    }
    totalCreditSpan.textContent = totalCredit;
    renderSelectedCourses();
    renderCourses();
}

// ยืนยันรายวิชา
confirmBtn.addEventListener("click", function() {
    if (totalCredit < 19 || totalCredit > 25) {
        alert("รวมหน่วยกิตต้องมากกว่า 19 แต่ไม่เกิน 25");
        return;
    }

    // ซ่อนส่วนของฟอร์มลงทะเบียน
    document.getElementById("scheduleContainer").style.display = "none";
    document.getElementById("studentForm").style.display = "none";

    // สร้างส่วนแสดงผลการลงทะเบียน
    const completionDiv = document.createElement("div");
    completionDiv.id = "completion-message";
    completionDiv.classList.add("completion-card");
    completionDiv.innerHTML = `
        <h3 class="completion-title">🎉 ยินดีด้วย! คุณลงทะเบียนสำเร็จแล้ว</h3>
        <p class="completion-text">คุณได้ลงทะเบียนวิชาดังต่อไปนี้:</p>
        <ul id="finalCourseList" class="final-course-list"></ul>
        <br>
        <p class="completion-text">หน่วยกิตรวม: <b class="total-credit-final">${totalCredit}</b> หน่วยกิต</p>
        <button id="exitButton" class="exit-button">ออกจากหน้าเว็บ</button>
    `;

    document.querySelector(".container").appendChild(completionDiv);

    // แสดงรายการวิชาที่ลงทะเบียนสำเร็จ
    const finalCourseList = document.getElementById("finalCourseList");
    selectedCourseOrder.forEach(code => {
        const li = document.createElement("li");
        li.textContent = `${code} (${courses[code].credit} หน่วยกิต)`;
        finalCourseList.appendChild(li);
    });

    // กำหนดการทำงานของปุ่มออกจากหน้าเว็บ
    document.getElementById("exitButton").addEventListener("click", () => {
        alert("ออกจากหน้าเว็บแล้ว!");
        window.close();
    });
});

// รีเซ็ตวิชาที่เลือกทั้งหมด
resetBtn.addEventListener("click", () => {
    for (const c in courses) {
        const check = document.getElementById(c);
        if (check) check.checked = false;
    }
    totalCredit = 0;
    selectedCourseOrder = [];
    totalCreditSpan.textContent = totalCredit;
    renderSelectedCourses();
    renderCourses();
    registrationMsg.textContent = "";
});

// รีเซ็ตช่องกรอกรหัสวิชาและวิชาที่ยังไม่ติ๊ก
resetCourseInputBtn.addEventListener("click", function() {
    courseInput.value = "";
    for (const code in courses) {
        const check = document.getElementById(code);
        if (check && !check.checked) {
            delete courses[code];
        }
    }
    renderCourses();
});
