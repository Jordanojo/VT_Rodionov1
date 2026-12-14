<?php
// Подключаем счётчик — он увеличивается при каждом запросе
require_once __DIR__ . '/counter.php';
?>
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Мой PHP-сайт</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <div class="header-inner">
      <h1>🌐 Мой первый PHP-сайт</h1>
      <nav>
        <a href="index.php">Главная</a>
        <a href="about.php">О нас</a>
      </nav>
      <p class="counter">👁 Страница открыта <strong><?php echo $visits; ?></strong> раз</p>
    </div>
  </header>
  <main>
