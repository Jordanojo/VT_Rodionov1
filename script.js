window.onload = function () {
    const currentTimeEl = document.getElementById('current-time');
    const mainBtn = document.getElementById('main-btn');
    const modal = document.getElementById('modal');
    const closeModalBtn = document.getElementById('close-modal');
    const secondsInput = document.getElementById('seconds-input');
    const startBtn = document.getElementById('start-btn');

    let countdownInterval = null;

    // 1. Обновление локального времени каждую секунду
    function updateLocalClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        currentTimeEl.textContent = `${hours}:${minutes}:${seconds}`;
    }

    updateLocalClock();
    setInterval(updateLocalClock, 1000);

    // 2. Открытие модального окна по кнопке
    mainBtn.addEventListener('click', function () {
        modal.classList.remove('hidden');
        secondsInput.value = '';
        secondsInput.focus();
    });

    // Закрытие модального окна по крестику
    closeModalBtn.addEventListener('click', function () {
        modal.classList.add('hidden');
    });

    // 3. Разрешаем ввод только цифр (от 0 до 9999)
    secondsInput.addEventListener('input', function () {
        this.value = this.value.replace(/\D/g, '');
        if (this.value.length > 4) {
            this.value = this.value.slice(0, 4);
        }
    });

    // Форматирование оставшихся секунд в вид 00:00:00
    function formatRemainingTime(totalSeconds) {
        const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSeconds % 60).padStart(2, '0');
        return `${hrs}:${mins}:${secs}`;
    }

    // 4. Запуск таймера по кнопке СТАРТ
    startBtn.addEventListener('click', function () {
        let remaining = parseInt(secondsInput.value, 10);

        // Проверка корректности числа (от 0 до 9999)
        if (isNaN(remaining) || remaining < 0 || remaining > 9999) {
            secondsInput.focus();
            return;
        }

        // Обязательно останавливаем предыдущий таймер, если он еще шел
        if (countdownInterval !== null) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }

        // Закрываем модальное окно и меняем вид кнопки
        modal.classList.add('hidden');
        mainBtn.classList.add('countdown-active');
        mainBtn.textContent = formatRemainingTime(remaining);

        // Запускаем новый обратный отсчет
        countdownInterval = setInterval(function () {
            remaining--;

            if (remaining >= 0) {
                mainBtn.textContent = formatRemainingTime(remaining);
            }

            if (remaining < 0) {
                clearInterval(countdownInterval);
                countdownInterval = null;

                setTimeout(function () {
                    alert('Таймер завершён!');
                    mainBtn.classList.remove('countdown-active');
                    mainBtn.textContent = 'Установить таймер';
                }, 50);
            }
        }, 1000);
    });
};
