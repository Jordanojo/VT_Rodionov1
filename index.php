<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['add_book'])) {
    $title = trim($_POST['title'] ?? '');
    $author = trim($_POST['author'] ?? '');

    if ($title !== '' && $author !== '') {
        $stmt = $pdo->prepare('INSERT INTO books (title, author, taken_by) VALUES (?, ?, NULL)');
        $stmt->execute([$title, $author]);
    }
    header('Location: index.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['issue_book'])) {
    $id = (int)($_POST['book_id'] ?? 0);
    $taken_by = trim($_POST['taken_by'] ?? '');

    if ($id > 0 && $taken_by !== '') {
        $stmt = $pdo->prepare('UPDATE books SET taken_by = ? WHERE id = ?');
        $stmt->execute([$taken_by, $id]);
    }
    header('Location: index.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['return_book'])) {
    $id = (int)($_POST['book_id'] ?? 0);

    if ($id > 0) {
        $stmt = $pdo->prepare('UPDATE books SET taken_by = NULL WHERE id = ?');
        $stmt->execute([$id]);
    }
    header('Location: index.php');
    exit;
}

$stmt = $pdo->query('SELECT * FROM books ORDER BY id ASC');
$books = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Библиотека</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">

<div class="container py-5">
    <h1 class="mb-4 fw-bold">📚 Библиотека</h1>

    <form method="POST" class="row g-3 mb-4 bg-white p-3 rounded shadow-sm border">
        <div class="col-md-5">
            <input type="text" name="title" class="form-control" placeholder="Название" required>
        </div>
        <div class="col-md-5">
            <input type="text" name="author" class="form-control" placeholder="Автор" required>
        </div>
        <div class="col-md-2 d-grid">
            <button type="submit" name="add_book" class="btn btn-primary">Добавить</button>
        </div>
    </form>

    <div class="table-responsive bg-white rounded shadow-sm border">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-dark">
                <tr>
                    <th style="width: 28%;">Название</th>
                    <th style="width: 25%;">Автор</th>
                    <th style="width: 17%;">Статус</th>
                    <th style="width: 30%;">Действие</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($books)): ?>
                    <tr>
                        <td colspan="4" class="text-center text-muted py-4">В библиотеке пока нет книг</td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($books as $book): ?>
                        <tr>
                            <td><?= htmlspecialchars($book['title']) ?></td>
                            <td><?= htmlspecialchars($book['author']) ?></td>
                            <td>
                                <?php if (!empty($book['taken_by'])): ?>
                                    <span class="badge bg-danger">У <?= htmlspecialchars($book['taken_by']) ?></span>
                                <?php else: ?>
                                    <span class="badge bg-success">Свободна</span>
                                <?php endif; ?>
                            </td>
                            <td>
                                <?php if (!empty($book['taken_by'])): ?>
                                    <form method="POST" class="d-inline">
                                        <input type="hidden" name="book_id" value="<?= (int)$book['id'] ?>">
                                        <button type="submit" name="return_book" class="btn btn-outline-secondary btn-sm">Вернуть</button>
                                    </form>
                                <?php else: ?>
                                    <form method="POST" class="d-flex gap-2">
                                        <input type="hidden" name="book_id" value="<?= (int)$book['id'] ?>">
                                        <input type="text" name="taken_by" class="form-control form-control-sm" placeholder="Кто взял" required>
                                        <button type="submit" name="issue_book" class="btn btn-outline-primary btn-sm">Выдать</button>
                                    </form>
                                <?php endif; ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

</body>
</html>
