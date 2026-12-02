# ENTITY — Dead by Daylight Meta Companion

Aplicação desktop e overlay flutuante para Windows desenvolvida para jogadores de **Dead by Daylight**, combinando telemetria oficial da Behaviour Interactive, catálogo atualizado em tempo real, gerador de builds por sinergia e um modo HUD discreto para utilização sobre **Borderless Windowed**.

---

## Como Executar

### 1. Modo Desenvolvimento (Hot Reload + Overlay Electron)
```bash
npm install
npm run dev
```

### 2. Modo Produção (Compilação Completa + Overlay Windows)
```bash
npm start
```

### 3. Atualizar Snapshot Local e Executar Testes
```bash
npm run sync:seed
npm test
```

---

## Atalhos Globais do Overlay (Configuráveis em Settings)

- `Alt+E` — Mostrar / Esconder a janela flutuante sobre o jogo.
- `Alt+C` — Alternar entre **Modo Expandido** e **Modo Compacto (HUD)**.
- `Alt+L` — Bloquear / Desbloquear posição (com opção **Click-Through Ghost HUD**).
- `Ctrl+K` — Pesquisa rápida global dentro da aplicação.

---

## Segurança Anti-Cheat (Easy Anti-Cheat)

A **ENTITY** opera estritamente como uma janela Win32 DWM independente (`Always on Top`):
- Zero injeção de código ou DLLs no processo `DeadByDaylight`.
- Zero leitura ou escrita de memória.
- Zero modificação de ficheiros do jogo.
- Compatível com **Borderless Windowed** (modo recomendado).
