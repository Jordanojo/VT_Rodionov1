<?php

// Экранирование для безопасного вывода в HTML
function e($value) {
    return htmlspecialchars($value ?? '', ENT_QUOTES, 'UTF-8');
}

// Валидация формы бронирования
function validateBooking($data) {
    $errors = [];

    // Имя
    $name = trim($data['name'] ?? '');
    if ($name === '') {
        $errors['name'] = 'Введите имя';
    } elseif (!preg_match('/^[А-Яа-яЁёA-Za-z\s\-]{2,50}$/u', $name)) {
        $errors['name'] = 'Имя: только буквы, пробелы и дефисы, 2–50 символов';
    }

    // Email
    $email = trim($data['email'] ?? '');
    if ($email === '') {
        $errors['email'] = 'Введите email';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Некорректный email';
    }

    // Телефон
    $phone = trim($data['phone'] ?? '');
    if ($phone === '') {
        $errors['phone'] = 'Введите телефон';
    } elseif (!preg_match('/^[\d\+\-\s]{10,15}$/', $phone)) {
        $errors['phone'] = 'Телефон: цифры, +, -, пробелы, 10–15 символов';
    }

    // Дата заезда
    $checkin = $data['checkin'] ?? '';
    if ($checkin === '') {
        $errors['checkin'] = 'Выберите дату заезда';
    } elseif ($checkin < date('Y-m-d')) {
        $errors['checkin'] = 'Дата заезда не может быть в прошлом';
    }

    // Дата выезда
    $checkout = $data['checkout'] ?? '';
    if ($checkout === '') {
        $errors['checkout'] = 'Выберите дату выезда';
    } elseif ($checkin !== '' && $checkout <= $checkin) {
        $errors['checkout'] = 'Дата выезда должна быть позже заезда';
    }

    // Тип номера
    $room = $data['room'] ?? '';
    if (!in_array($room, ['standard', 'lux', 'suite'], true)) {
        $errors['room'] = 'Выберите тип номера';
    }

    // Гости
    $guests = (int) ($data['guests'] ?? 0);
    if ($guests < 1 || $guests > 4) {
        $errors['guests'] = 'Количество гостей: от 1 до 4';
    }

    return $errors;
}

// Названия типов номеров
function roomName($key) {
    $names = [
        'standard' => 'Стандарт',
        'lux'      => 'Люкс',
        'suite'    => 'Президентский'
    ];
    return $names[$key] ?? $key;
}

// Отправка данных бронирования через SMTP
function sendBookingSmtp($booking) {
    // === НАСТРОЙКИ SMTP (укажите ваши данные отправителя) ===
    $smtpHost = 'ssl://smtp.yandex.ru'; // Для Mail.ru: ssl://smtp.mail.ru | Для Gmail: ssl://smtp.gmail.com
    $smtpPort = 465;
    $smtpUser = 'ваш_логин@yandex.ru';   // Ваш email, с которого пойдёт письмо
    $smtpPass = 'ваш_пароль_приложения'; // Пароль приложения из настроек почты
    $toEmail  = 'super.malien@ya.ru';    // Почта получателя по заданию

    $subject = 'Новое бронирование: Отель «Уютный уголок»';
    $body = "Поступила новая заявка на бронирование номера:\r\n\r\n"
          . "Имя: " . $booking['name'] . "\r\n"
          . "Email клиента: " . $booking['email'] . "\r\n"
          . "Телефон: " . $booking['phone'] . "\r\n"
          . "Дата заезда: " . $booking['checkin'] . "\r\n"
          . "Дата выезда: " . $booking['checkout'] . "\r\n"
          . "Тип номера: " . roomName($booking['room']) . "\r\n"
          . "Количество гостей: " . $booking['guests'] . "\r\n"
          . "Дата оформления: " . date('Y-m-d H:i:s') . "\r\n";

    $socket = @fsockopen($smtpHost, $smtpPort, $errno, $errstr, 15);
    if (!$socket) {
        return false;
    }

    $read = function () use ($socket) {
        $response = '';
        while ($line = fgets($socket, 515)) {
            $response .= $line;
            if (substr($line, 3, 1) === ' ') {
                break;
            }
        }
        return $response;
    };

    $send = function ($cmd) use ($socket, $read) {
        fwrite($socket, $cmd . "\r\n");
        return $read();
    };

    $read();
    $send('EHLO localhost');
    $send('AUTH LOGIN');
    $send(base64_encode($smtpUser));
    $authRes = $send(base64_encode($smtpPass));

    if (strpos($authRes, '235') === false) {
        fclose($socket);
        return false;
    }

    $send("MAIL FROM:<{$smtpUser}>");
    $send("RCPT TO:<{$toEmail}>");
    $send('DATA');

    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $headers  = "From: =?UTF-8?B?" . base64_encode('Отель «Уютный уголок»') . "?= <{$smtpUser}>\r\n";
    $headers .= "To: <{$toEmail}>\r\n";
    $headers .= "Reply-To: <{$booking['email']}>\r\n";
    $headers .= "Subject: {$encodedSubject}\r\n";
    $headers .= "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $headers .= "Content-Transfer-Encoding: 8bit\r\n";

    $dataRes = $send($headers . "\r\n" . $body . "\r\n.");
    $send('QUIT');
    fclose($socket);

    return strpos($dataRes, '250') !== false;
}
