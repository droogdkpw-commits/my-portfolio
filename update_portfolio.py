"""
DROOG.DIGITAL — update_portfolio.py

Автоматически обновляет раздел «ПРОЕКТЫ ИЗ GITHUB» на сайте-портфолио.

Что делает:
  1. Через GitHub API забирает список ВСЕХ публичных репозиториев аккаунта.
  2. Генерирует HTML-блок с карточками проектов (имя, описание, язык, звёзды).
  3. Читает index.html репозитория my-portfolio и вставляет карточки между
     маркерами <!-- AUTO_PROJECTS_START --> ... <!-- AUTO_PROJECTS_END -->.
  4. Если блок изменился — делает коммит/пуш через GitHub Contents API.

Запуск:
  локально:            python update_portfolio.py        (использует `gh auth token`)
  в GitHub Actions:    python update_portfolio.py        (использует $GITHUB_TOKEN)

Не требует внешних зависимостей — только стандартная библиотека Python.
"""

from __future__ import annotations

import base64
import html
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

API = "https://api.github.com"
PORTFOLIO_REPO = "my-portfolio"
INDEX_PATH = "index.html"

START = "<!-- AUTO_PROJECTS_START -->"
END = "<!-- AUTO_PROJECTS_END -->"

HEADERS = {
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "droog-portfolio-updater",
}


def log(msg: str) -> None:
    print(msg, flush=True)


def get_token() -> str:
    """Токен: из окружения (Actions) либо из GitHub CLI (локально)."""
    env = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if env:
        return env
    try:
        res = subprocess.run(
            ["gh", "auth", "token"], capture_output=True, text=True, timeout=30
        )
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout.strip()
    except Exception:
        pass
    log("ОШИБКА: нет токена GitHub (GITHUB_TOKEN или `gh auth token`)")
    sys.exit(1)


TOKEN = get_token()
HEADERS["Authorization"] = f"Bearer {TOKEN}"


def api(method: str, path: str, data: dict | None = None) -> dict:
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(API + path, data=body, headers=HEADERS, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            text = resp.read().decode("utf-8")
            return json.loads(text) if text.strip() else {}
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"HTTP {exc.code}: {exc.read().decode('utf-8', 'replace')[:300]}") from exc


def list_repos(owner: str) -> list[dict]:
    """Возвращает все публичные репозитории владельца."""
    repos: list[dict] = []
    page = 1
    while True:
        batch = api("GET", f"/users/{owner}/repos?per_page=100&page={page}&sort=updated")
        if not batch:
            break
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return repos


def build_cards(repos: list[dict]) -> str:
    """Собирает HTML-карточки из списка репозиториев."""
    cards: list[str] = []
    for r in repos:
        if r.get("fork"):
            continue  # пропускаем форки
        if r.get("name") == PORTFOLIO_REPO:
            continue  # сам сайт не показываем
        name = html.escape(r.get("name", ""))
        desc = html.escape((r.get("description") or "Без описания")[:140])
        lang = html.escape(r.get("language") or "code")
        url = html.escape(r.get("html_url", "#"), quote=True)
        stars = r.get("stargazers_count", 0)
        forks = r.get("forks_count", 0)
        cards.append(
            f'<a class="gh-card" href="{url}" target="_blank" rel="noopener">\n'
            f'  <span class="gh-card__lang">{lang}</span>\n'
            f'  <b class="gh-card__name">{name}</b>\n'
            f'  <p class="gh-card__desc">{desc}</p>\n'
            f'  <span class="gh-card__meta">&#9733; {stars} &middot; {forks} forks</span>\n'
            f"</a>"
        )
    return "\n".join(cards)


def inject_block(content: str, cards: str) -> tuple[str, bool]:
    """Вставляет карточки между маркерами. Возвращает (новый_контент, изменилось_ли)."""
    block = f"{START}\n{cards}\n{END}"
    if START in content and END in content:
        i = content.index(START) + len(START)
        j = content.index(END)
        new = content[:i] + "\n" + cards + "\n" + content[j:]
        return new, new != content
    # Маркеров нет — вставляем перед </main> (запасной вариант)
    if "</main>" in content:
        new = content.replace("</main>", block + "\n</main>", 1)
        return new, True
    return content, False


def read_index(owner: str) -> tuple[str, str]:
    """Возвращает (содержимое, sha) файла index.html из репозитория."""
    data = api("GET", f"/repos/{owner}/{PORTFOLIO_REPO}/contents/{INDEX_PATH}")
    content = base64.b64decode(data["content"]).decode("utf-8")
    return content, data["sha"]


def write_index(owner: str, content: str, sha: str) -> None:
    """Коммитит и пушит index.html через Contents API (PUT = коммит + пуш)."""
    payload = {
        "message": "auto: обновить карточки проектов из GitHub",
        "content": base64.b64encode(content.encode("utf-8")).decode("ascii"),
        "sha": sha,
    }
    api("PUT", f"/repos/{owner}/{PORTFOLIO_REPO}/contents/{INDEX_PATH}", payload)
    log("index.html обновлён (коммит создан)")


def get_owner() -> str:
    """Владелец аккаунта: из GITHUB_REPOSITORY (Actions) или из /user (локально)."""
    env = os.environ.get("GITHUB_REPOSITORY")  # формат "owner/repo"
    if env and "/" in env:
        return env.split("/")[0]
    return api("GET", "/user")["login"]


def main() -> int:
    owner = get_owner()
    log(f"Аккаунт: {owner}")

    repos = list_repos(owner)
    log(f"Публичных репозиториев: {len(repos)}")

    cards = build_cards(repos)
    card_count = cards.count('<a class="gh-card"')
    log(f"Карточек сгенерировано: {card_count}")

    content, sha = read_index(owner)
    new_content, changed = inject_block(content, cards)
    if not changed:
        log("Блок проектов уже актуален — изменений нет, пуш не нужен.")
        return 0

    write_index(owner, new_content, sha)
    log("Готово: карточки проектов обновлены.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:  # noqa: BLE001
        log(f"ОШИБКА: {type(exc).__name__}: {exc}")
        sys.exit(1)
