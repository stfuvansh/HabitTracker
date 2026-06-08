let habitInput = document.getElementById("habitInput")
let addBtn = document.getElementById("addBtn")
let habitsContainer = document.getElementById("habitsContainer")
let weekLabel = document.getElementById("weekLabel")
let prevWeekBtn = document.getElementById("prevWeekBtn")
let nextWeekBtn = document.getElementById("nextWeekBtn")

let habits = []
let weekOffset = 0  // 0 = current week, -1 = last week, etc.

function addHabit() {
    let habit = habitInput.value.trim()
    if (habit === "") return
    habits.push({ name: habit, completedDates: [] })
    saveHabits()
    renderHabits()
    habitInput.value = ""
}

addBtn.addEventListener("click", addHabit)

habitInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") addHabit()
})

function getWeekDates(offset) {
    let days = []
    let today = new Date()
    let day = today.getDay()
    let daysBack = day === 0 ? 6 : day - 1
    let monday = new Date(today)
    monday.setDate(today.getDate() - daysBack + offset * 7)
    for (let i = 0; i <= 6; i++) {
        let date = new Date(monday)
        date.setDate(monday.getDate() + i)
        days.push(date)
    }
    return days
}

function formatWeekLabel(dates) {
    let options = { month: "short", day: "numeric" }
    let start = dates[0].toLocaleDateString("en-US", options)
    let end = dates[6].toLocaleDateString("en-US", options)
    let year = dates[6].getFullYear()
    if (weekOffset === 0) return `This Week  ·  ${start} – ${end}, ${year}`
    if (weekOffset === -1) return `Last Week  ·  ${start} – ${end}, ${year}`
    if (weekOffset < -1) return `${Math.abs(weekOffset)} Weeks Ago  ·  ${start} – ${end}, ${year}`
    if (weekOffset === 1) return `Next Week  ·  ${start} – ${end}, ${year}`
    return `${start} – ${end}, ${year}`
}

function updateNavState() {
    // Don't allow going beyond current week
    nextWeekBtn.disabled = weekOffset >= 0
    nextWeekBtn.style.opacity = weekOffset >= 0 ? "0.4" : "1"
    nextWeekBtn.style.pointerEvents = weekOffset >= 0 ? "none" : "auto"
}

function deleteHabit(index) {
    habits.splice(index, 1)
    saveHabits()
    renderHabits()
}

function renderHabits() {
    habitsContainer.innerHTML = ""
    let weekDates = getWeekDates(weekOffset)

    weekLabel.textContent = formatWeekLabel(weekDates)
    updateNavState()

    let isCurrentWeek = weekOffset === 0

    habits.forEach(function(habit, habitIndex) {
        let divcard = document.createElement("div")
        divcard.className = "habit-card"
        habitsContainer.appendChild(divcard)

        let completedCount = weekDates.filter(function(date) {
            return habit.completedDates.indexOf(date.toISOString().split('T')[0]) !== -1
        }).length

        divcard.innerHTML = `
        <div class="habit-top">
            <div class="habit-title-group">
                <h3>${habit.name}</h3>
                <span class="streak-badge">${completedCount}/7</span>
            </div>
            <button class="deleteBtn" onclick="deleteHabit(${habitIndex})"><i class="fa-solid fa-trash"></i></button>
        </div>
        <div class="days-row">
        ${weekDates.map(function(date) {
            let dateStr = date.toISOString().split('T')[0]
            let isCompleted = habit.completedDates.indexOf(dateStr) !== -1
            let isToday = date.toDateString() === new Date().toDateString()
            return `<div class="day-box ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''} ${!isCurrentWeek ? 'past-week' : ''}">
                <p>${date.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                <p>${date.getDate()}</p>
            </div>`
        }).join("")}
        </div>
        `

        divcard.querySelectorAll(".day-box").forEach(function(box, index) {
            if (!isCurrentWeek) return  // read-only for past weeks
            box.addEventListener("click", function() {
                let clickedDate = weekDates[index].toISOString().split('T')[0]
                let pos = habit.completedDates.indexOf(clickedDate)
                if (pos === -1) {
                    habit.completedDates.push(clickedDate)
                } else {
                    habit.completedDates.splice(pos, 1)
                }
                box.classList.toggle("completed")

                // update streak badge live
                let newCount = weekDates.filter(function(d) {
                    return habit.completedDates.indexOf(d.toISOString().split('T')[0]) !== -1
                }).length
                divcard.querySelector(".streak-badge").textContent = newCount + "/7"

                saveHabits()
            })
        })
    })

    if (habits.length === 0) {
        habitsContainer.innerHTML = `
        <div class="empty-state">
            <i class="fa-regular fa-calendar-check"></i>
            <p>No habits yet. Add one above!</p>
        </div>`
    }
}

function saveHabits() {
    localStorage.setItem("habits", JSON.stringify(habits))
}

function loadHabits() {
    let stored = localStorage.getItem("habits")
    if (stored) {
        habits = JSON.parse(stored)
    }
    renderHabits()
}

loadHabits()

function newWeek() {
    if (!confirm("Reset all habits for the current week? This can't be undone.")) return
    let weekDates = getWeekDates(0)
    habits.forEach(function(habit) {
        weekDates.forEach(function(date) {
            let dateStr = date.toISOString().split('T')[0]
            let pos = habit.completedDates.indexOf(dateStr)
            if (pos !== -1) habit.completedDates.splice(pos, 1)
        })
    })
    weekOffset = 0
    saveHabits()
    renderHabits()
}

function prevWeek() {
    weekOffset--
    renderHabits()
}

function nextWeek() {
    if (weekOffset >= 0) return
    weekOffset++
    renderHabits()
}