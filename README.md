# NOVEX Digital — local full-stack starter
Windows / PowerShell: open two terminals in VS Code.

Backend:
```
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python manage.py seed
python manage.py createsuperuser
python manage.py runserver
```
Frontend (second terminal from project root):
```
cd frontend
npm install
npm run dev
```
Website: http://localhost:5173/ ; React admin: http://localhost:5173/admin-dashboard ; Django admin: http://127.0.0.1:8000/admin/ . The homepage is a NOVEX-branded performance marketing landing page with an enquiry form, service overview, measurement approach, illustrative campaign concepts, and FAQs. Use the superuser credentials you created. Edit sections (items are JSON arrays of objects with title and text), visibility, order, animation and brand settings. Save then reload the public page. Submit the growth-plan form and inspect Leads. Opt into analytics to record supported events. The Analytics tab shows event trends, action breakdowns and top targets for the last 7, 30 or 90 days; event records remain read-only in React. Demo content is illustrative. Running `python manage.py seed` fills demo cards with specific descriptions and only replaces the old generic placeholder text, leaving other edited card copy unchanged.

This is a local starter, not production-ready. Dependencies were not installed or runtime-tested in the generation environment. No email delivery, real booking calendar, media uploads, separate blog detail routes, advanced analytics charts, granular roles, version history, or deployment configuration are included. Newsletter stores opt-ins but does not send mail. Before deployment configure HTTPS, secret key, DEBUG=0, hosts, production database, CORS, secure authentication, retention and spam protection. Review accessibility and privacy before publishing. The default development secret must never be used in production.
