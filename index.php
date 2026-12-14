<?php
session_start();
require_once 'functions.php';

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $errors = validateBooking($_POST);

    if (empty($errors)) {
        $_SESSION['booking'] = [
            'name'     => trim($_POST['name']),
            'email'    => trim($_POST['email']),
            'phone'    => trim($_POST['phone']),
            'checkin'  => $_POST['checkin'],
            'checkout' => $_POST['checkout'],
            'room'     => $_POST['room'],
            'guests'   => (int) $_POST['guests']
        ];
        header('Location: confirm.php');
        exit;
    }
}
?>
<?php require_once 'header.php'; ?>

<h2>Шаг 1. Бронирование номера</h2>

<?php if (!empty($errors)): ?>
    <div class="errors">
        <strong>Исправьте ошибки:</strong>
        <ul>
            <?php foreach ($errors as $error): ?>
                <li><?php echo e($error); ?></li>
            <?php endforeach; ?>
        </ul>
    </div>
<?php endif; ?>

<form method="post" action="index.php" class="booking-form">
    <label>Имя:
        <input type="text" name="name" value="<?php echo e($_POST['name'] ?? ''); ?>">
    </label>

    <label>Email:
        <input type="email" name="email" value="<?php echo e($_POST['email'] ?? ''); ?>">
    </label>

    <label>Телефон:
        <input type="tel" name="phone" value="<?php echo e($_POST['phone'] ?? ''); ?>">
    </label>

    <label>Дата заезда:
        <input type="date" name="checkin" value="<?php echo e($_POST['checkin'] ?? ''); ?>">
    </label>

    <label>Дата выезда:
        <input type="date" name="checkout" value="<?php echo e($_POST['checkout'] ?? ''); ?>">
    </label>

    <label>Тип номера:
        <select name="room">
            <option value="">— Выберите —</option>
            <option value="standard" <?php echo (($_POST['room'] ?? '') === 'standard') ? 'selected' : ''; ?>>Стандарт</option>
            <option value="lux" <?php echo (($_POST['room'] ?? '') === 'lux') ? 'selected' : ''; ?>>Люкс</option>
            <option value="suite" <?php echo (($_POST['room'] ?? '') === 'suite') ? 'selected' : ''; ?>>Президентский</option>
        </select>
    </label>

    <label>Количество гостей:
        <input type="number" name="guests" min="1" max="4" value="<?php echo e($_POST['guests'] ?? '1'); ?>">
    </label>

    <button type="submit" class="btn-primary">Продолжить</button>
</form>

<?php require_once 'footer.php'; ?>
