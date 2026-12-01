# Studio Nanda Beauty — Modelo demonstrativo

Landing page + agenda online + área administrativa para o **Studio Nanda Beauty** (studio de beleza · R. São Teodoro, 658 – Itaquera, SP). Une o melhor dos dois modelos anteriores — a landing imersiva da **Elo Beleza** e o lembrete no calendário do **Studio Laudiceia Santos** — com foco total em **agendar**. **Sem backend**: dados mock + `localStorage`.

**Sem lembrete por WhatsApp.** O lembrete é um **evento no calendário do próprio celular da cliente** (iPhone ou Android), com os avisos que ela escolhe.

## Rodar

```bash
npm install
npm run dev
```

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/` | Landing — logo depois do topo já mostra **horários livres reais** por serviço |
| `/agendar` | Agendamento em **3 passos** (aceita `?servico=`, `?categoria=`, `?pro=`, `?data=&hora=`, `?origem=`) |
| `/agendar/confirmado` | Confirmação + **salvar lembrete no celular** |
| `/agendar/gerenciar` | **Meus horários**: ver, remarcar ou cancelar (já abre com os horários se os dados foram lembrados) |
| `/admin` | Login simulado (qualquer senha) — Administradora ou Profissional |
| `/admin/agenda` | Agenda Dia / Semana / Mês, bloqueios, concluir atendimento |
| `/admin/dashboard` | Painel **Hoje** + indicadores, canais de origem, clientes para chamar de volta |
| `/admin/clientes` | Clientes e histórico |
| `/admin/divulgar` | **Link de agendamento**: copiar, QR Codes por canal, textos prontos e **cartaz A4** para o balcão |
| `/privacidade` | Política de Privacidade (modelo) |

## O que mudou em relação aos modelos anteriores

### Para a cliente saber ONDE agendar
- **Um link só** (`/agendar`) em todo lugar: botão "Agendar" fixo no topo e na barra inferior do celular, bio do Instagram, Google Maps e QR Code no balcão.
- A seção **"Escolha um horário livre agora"** logo abaixo do topo mostra os próximos horários de cada serviço; um toque leva direto para a confirmação.
- Bloco **"Onde agendar?"** na landing e pergunta no FAQ.
- `/admin/divulgar` gera o link com marcador por canal (`?origem=instagram | google | qrcode`), os QR Codes e o cartaz para imprimir. O dashboard mostra **de onde vêm os agendamentos**.

### Agendamento (UX)
- **3 passos em vez de 5**: Serviço → Horário → Confirmar. Profissional virou um filtro opcional ("Sem preferência" mostra mais horários).
- Cada serviço mostra o **próximo horário livre** ("Hoje, 15:00") antes de qualquer clique; busca por texto e categorias com "Mais pedidos".
- **Faixa de dias** com "N vagas / lotado / fechado"; o primeiro dia com vaga já vem aberto; horários em **manhã / tarde / noite**; tocar no horário avança.
- **Resumo sempre visível** (lateral no computador, barra fixa no celular) com "Alterar" em cada item.
- **Dados lembrados no aparelho** (opcional): na volta, "Quase lá, Ana!" e é só confirmar.
- Links diretos funcionam (`/agendar?servico=manicure&data=2026-12-03&hora=10:00`).

### Lembrete no calendário (sem WhatsApp)
Código em `src/lib/calendar.ts` e `src/components/calendar/AddToCalendar.tsx` (herdado do Studio Laudiceia).
1. A cliente escolhe quando quer o aviso: 1 dia, 3 h, 1 h ou 30 min antes (padrão: 1 dia + 3 h).
2. O botão se adapta: **iPhone** → "Salvar no Calendário do iPhone"; **Android** → "Salvar na agenda do celular"; computador → baixar.
3. Arquivo `.ics` (RFC 5545) com um `VALARM` por aviso, endereço, link "Como chegar" e o **link de remarcar/cancelar**.
4. Remarcou → mesmo `UID` com `SEQUENCE` maior (o calendário substitui, não duplica). Cancelou → `METHOD:CANCEL`.
5. Alternativa "Abrir no Google Agenda" (usa a notificação padrão da agenda — avisado na tela).

**Na versão com backend:** servir o `.ics` por uma rota (`/api/agendamento/[id].ics`) e, opcionalmente, um feed `webcal://` por cliente para as remarcações atualizarem sozinhas.

### Área administrativa
- Painel **Hoje** no dashboard: atendimentos do dia e valor previsto, próxima cliente, próximos 7 dias, agendamentos feitos pelo link.
- Período padrão "Últimos 30 dias"; gráfico **"De onde vêm os agendamentos"** por canal.
- **Manutenções automáticas**: ao concluir alongamento em gel ou extensão de cílios, a manutenção já entra na agenda (21 dias). "Clientes para chamar de volta" lista gel, sobrancelha, henna e progressiva atrasados.
- Nova página **Divulgar link**.

## Onde trocar os dados

- **Todos os dados ilustrativos**: `src/data/demo.ts` (categorias, equipe, serviços, preços, horário, depoimentos, FAQ, gerador de histórico).
- **Dados reais usados** (listagem pública na Fresha): nome, endereço, telefone (11) 97819-0954 e "studio de beleza" em Itaquera.
- **A confirmar com o studio**: equipe (Camila e Jéssica são fictícias), serviços e preços, horário de funcionamento, Instagram, coordenadas exatas, logo e cores.
- **Cores e fontes**: `src/app/globals.css` e `src/app/layout.tsx`. Paleta **provisória** (nude + terracota) — ver `docs/DESIGN_SYSTEM.md`.

O botão "Restaurar demo" na área interna apaga os agendamentos criados no navegador.

## Imagens e vídeo

Todas as mídias são **ilustrativas** (vídeos da [Mixkit](https://mixkit.co), Licença gratuita Mixkit — uso comercial sem atribuição), reaproveitadas do modelo anterior. Substituir por fotos e vídeos reais do studio (unhas, cílios, sobrancelhas) em `src/assets/media/` e `public/media/`.
