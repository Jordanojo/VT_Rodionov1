<?php
session_start();
require_once 'functions.php';

if (!isset($_SESSION['booking'])) {
    header('Location: index.php');
    exit;
}

$booking = $_SESSION['booking'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $line = implode(' | ', [
        $booking['name'],
        $booking['email'],
        $booking['phone'],
        $booking['checkin'],
        $booking['checkout'],
        roomName($booking['room']),
        $booking['guests'],
        date('Y-m-d H:i:s')
    ]) . PHP_EOL;

    file_put_contents('bookings.txt', $line, FILE_APPEND | LOCK_EX);

    // Отправка письма на super.malien@ya.ru через SMTP
    sendBookingSmtp($booking);

    unset($_SESSION['booking']);
    header('Location: success.php');
    exit;
}
?>
<?php require_once 'header.php'; ?>

<h2>Шаг 2. Подтверждение бронирования</h2>

<div class="booking-summary">
    <p><strong>Имя:</strong> <?php echo e($booking['name']); ?></p>
    <p><strong>Email:</strong> <?php echo e($booking['email']); ?></p>
    <p><strong>Телефон:</strong> <?php echo e($booking['phone']); ?></p>
    <p><strong>Дата заезда:</strong> <?php echo e($booking['checkin']); ?></p>
    <p><strong>Дата выезда:</strong> <?php echo e($booking['checkout']); ?></p>
    <p><strong>Тип номера:</strong> <?php echo e(roomName($booking['room'])); ?></p>
    <p><strong>Гостей:</strong> <?php echo e($booking['guests']); ?></p>
</div>

<form method="post" action="confirm.php" class="confirm-actions">
    <button type="submit" class="btn-primary">Подтвердить бронирование</button>
    <a href="index.php" class="back-link">← Назад к форме</a>
</form>

<?php require_once 'footer.php'; ?>
