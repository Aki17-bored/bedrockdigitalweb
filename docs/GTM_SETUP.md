# Google Tag Manager & GA4 Setup Guide — Bedrock Digital

- **GTM Container ID**: `GTM-T8SRWQN4`
- **Microsoft Clarity Project ID**: `zuhgc7wdas`
- **Production Domain**: `https://www.bedrockdigital.online/`

## 1. Existing Implementation
- `js/analytics.js` loads GTM (`GTM-T8SRWQN4`) and Microsoft Clarity (`zuhgc7wdas`) **only after visitor consent** (`localStorage.bedrock_consent === 'granted'`) and **only on production** (`www.bedrockdigital.online` / `bedrockdigital.online`), unless `?debug_analytics=1` is passed.
- Sensitive forms (`#contact-form`) and chatbot messages (`#chat-messages`) are masked with `data-clarity-mask="true"`.

## 2. GTM Container Configuration Steps
1. Open Google Tag Manager and select container **`GTM-T8SRWQN4`**.
2. Check **Tags** for an existing **Google Tag (GA4)**. If missing, create a **Google Tag** with your GA4 Measurement ID (`G-XXXXXXXXXX`) and trigger on **All Pages**.
3. Create **Data Layer Variables** for: `page_path`, `button_location`, `platform`, `project_category`, `preview_type`, `question_id`, `form_id`.
4. Create **Custom Event Triggers** for:
   - `generate_lead` (Primary Key Event)
   - `click_whatsapp`, `click_phone`, `click_email` (High-Intent)
   - `social_click`, `faq_open`, `select_project_category`, `desktop_preview_select`, `mobile_preview_select`, `form_start`, `form_submit_attempt` (Engagement)
5. Test with **GTM Preview / Tag Assistant** using `?debug_analytics=1`, verify in **GA4 DebugView**, and **Publish** the container.
6. In **GA4 Admin → Events**, mark `generate_lead` as a **Key Event**.
