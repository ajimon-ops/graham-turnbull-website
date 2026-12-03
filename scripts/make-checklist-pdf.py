"""Generates public/downloads/loan-preparation-checklist.pdf.
Keep in sync with `checklist` in src/data/content.ts. Run: python3 scripts/make-checklist-pdf.py"""
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor

INK, STONE, GOLD, LINE = HexColor('#16191c'), HexColor('#77706a'), HexColor('#b48f5a'), HexColor('#d9d2c5')
GROUPS = [
  ('Identification', ['Driver licence or passport', 'Medicare card', 'Proof of current residential address']),
  ('Income (employed)', ['Two most recent payslips', 'Most recent PAYG payment summary or income statement', 'Employment contract or letter if you are new in your role']),
  ('Income (self-employed)', ['Two most recent years of personal and business tax returns', 'Notices of assessment', 'Recent BAS statements', "Your accountant's details"]),
  ('Savings and assets', ['Recent statements for savings and transaction accounts', 'Evidence of genuine savings, if required by the lender', 'Superannuation and share statements', 'Details of other properties you own']),
  ('Liabilities', ['Statements for existing home loans', 'Credit card statements and limits', 'Personal, car or HECS-HELP loan details', 'Buy now, pay later accounts']),
  ('The property', ['Contract of sale (once you have one)', 'Building contract and plans, for construction', 'Rental appraisal or lease, for investment properties']),
]
W, H = A4
c = canvas.Canvas('public/downloads/loan-preparation-checklist.pdf', pagesize=A4)
c.setTitle('Loan Preparation Checklist'); c.setAuthor('Graham Turnbull Financial Services')
M = 56
c.setFillColor(HexColor('#f8f5ef')); c.rect(0, 0, W, H, fill=1, stroke=0)
c.setFillColor(GOLD); c.setFont('Helvetica', 8); c.drawString(M, H - 60, 'GRAHAM TURNBULL FINANCIAL SERVICES')
c.setFillColor(INK); c.setFont('Times-Roman', 30); c.drawString(M, H - 100, 'Loan preparation checklist')
c.setFillColor(STONE); c.setFont('Helvetica', 9.5)
c.drawString(M, H - 122, 'Documents lenders commonly ask for. Requirements vary by lender and by your circumstances.')
y = H - 160
col_w = (W - 2 * M - 24) / 2
positions = []
for i, (g, items) in enumerate(GROUPS):
    col = i % 2
    if col == 0 and i: y = row_bottom - 22
    if col == 0: row_top = y; row_bottom = y
    x = M + col * (col_w + 24); yy = row_top
    c.setStrokeColor(INK); c.setLineWidth(0.8); c.line(x, yy, x + col_w, yy)
    c.setFillColor(GOLD); c.setFont('Times-Italic', 10); c.drawString(x, yy - 16, f'{i+1:02d}')
    c.setFillColor(INK); c.setFont('Times-Roman', 15); c.drawString(x + 20, yy - 16, g)
    yy -= 30
    for it in items:
        c.setStrokeColor(STONE); c.setLineWidth(0.6); c.rect(x, yy - 3, 9, 9, stroke=1, fill=0)
        c.setFillColor(INK); c.setFont('Helvetica', 9)
        words, line, lines = it.split(), '', []
        for w in words:
            t = (line + ' ' + w).strip()
            if c.stringWidth(t, 'Helvetica', 9) > col_w - 20: lines.append(line); line = w
            else: line = t
        lines.append(line)
        for j, ln in enumerate(lines): c.drawString(x + 18, yy - j * 12, ln)
        bottom = yy - 12 * (len(lines) - 1) - 7
        c.setStrokeColor(LINE); c.setLineWidth(0.4); c.line(x, bottom, x + col_w, bottom)
        yy = bottom - 15
    row_bottom = min(row_bottom, yy)
c.setFillColor(STONE); c.setFont('Helvetica', 7.5)
foot = ['This checklist is a general guide only and is not a complete list. You may be asked for different or additional documents.',
        'Please do not send sensitive documents by unsecured email; we will explain how to share them securely.',
        'Graham Turnbull Financial Services · 1300 686 877 · admin@gtfinancialservices.com.au · Nexus Building, Level 5, 4 Columbia Court, Norwest NSW 2153',
        'Credit Licensee: Vow Financial Pty Ltd, ACN 138 789 161, Australian Credit Licence 390261.']
for k, t in enumerate(foot): c.drawString(M, 70 - k * 11, t)
c.showPage(); c.save()
print('ok')
