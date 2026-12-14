<?php
$counterFile = __DIR__ . '/visits.txt';

// 1. Если файла нет — создать с нулём
if (!file_exists($counterFile)) {
    file_put_contents($counterFile, '0');
}

// 2. Прочитать текущее значение
$visits = (int) file_get_contents($counterFile);

// 3. Увеличить на 1
$visits++;

// 4. Записать обратно
file_put_contents($counterFile, $visits);
