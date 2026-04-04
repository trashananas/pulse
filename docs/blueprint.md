# **App Name**: Pulse

## Core Features:

- Аутентификация пользователя: Регистрация, вход и выход из системы с использованием Firebase Auth для управления учетными записями пользователей.
- Создание постов с медиа: Пользователи могут создавать короткие текстовые посты и прикреплять к ним одно изображение, которое загружается в Firebase Storage.
- Динамическая лента: Отображение персонализированной ленты постов от подписок в реальном времени, с возможностью быстрой подгрузки новых сообщений вверху.
- Взаимодействие с постами: Возможность лайкать, отвечать и 'репостить' (простой шаринг) сообщения других пользователей, с мгновенным обновлением состояния и счетчиков.
- Управление профилем и подписками: Просмотр и редактирование личного профиля (аватар, био), а также функционал подписки и отписки от других пользователей.
- Поиск по пользователям и постам: Функциональность для поиска пользователей по имени или никнейму, а также для поиска постов по ключевым словам.
- Уведомления и закладки: Получение базовых уведомлений о лайках, ответах и подписках, а также возможность сохранять посты в личные закладки для последующего просмотра.

## Style Guidelines:

- Primary color: Monochrome palette. Main interactive elements (buttons, links, active states) will use a strong contrast, such as a dark grey or black on light backgrounds, or white on dark backgrounds.
- Background color: A very light grey (#F8F8F8) for the main content areas in light mode, and a dark grey (#1A1A1A) for dark mode, ensuring cleanliness and readability without strong colors.
- Accent color: No distinct accent color. Focus on varying shades of grey and black for emphasis, borders, and subtle distinctions.
- Font: 'Inter' (sans-serif) for all text (headlines and body), providing a modern, neutral, and highly readable typographic foundation.
- Custom-drawn, minimalist line-art icons will be used consistently throughout the application, specifically avoiding standard icon libraries to ensure a unique and branded feel. Icons will be monochrome to match the color scheme.
- Desktop layout features three columns: navigation on the left, main feed in the center, and contextual content on the right. Mobile design is adaptive, focusing on a single content column with a prominent bottom navigation bar for ease of use.
- Subtle, fast, and functional animations will provide immediate visual feedback for user actions and state changes, ensuring a perception of speed and responsiveness without clutter.