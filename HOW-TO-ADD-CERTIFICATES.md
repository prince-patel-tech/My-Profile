# How to Add a New Certificate, Masterclass, or Award

You do **not** need to edit `index.html` when adding a new credential. Everything in the **Certifications, Masterclasses & Awards** section is rendered automatically from **`content/certificates.json`**.

## Step 1 — Choose the Right Folder
Save your original PDF file in the matching directory (use lowercase letters, numbers, and hyphens — no spaces):

| Type | Folder |
|---|---|
| Professional certification, course, masterclass, simulation | `assets/documents/certificates/` |
| Competition award / honor | `assets/documents/awards/` |
| Exam score report / marksheet / supporting doc | `assets/documents/results/` |
| Updated Resume / CV | `assets/documents/resume/Prince_Patel_Resume.pdf` |

Example:
```
assets/documents/certificates/new-python-certificate.pdf
```

## Step 2 — Generate a Small Preview Thumbnail (Optional, Recommended)
Rendering a lightweight WebP thumbnail keeps the website fast on mobile phones (the full PDF is only downloaded when someone clicks **Preview PDF** or **Download PDF**).

Using Python with `pymupdf` and `pillow`:
```bash
python -c "import pymupdf; from PIL import Image; d=pymupdf.open('assets/documents/certificates/new-python-certificate.pdf'); p=d[0]; z=720/max(p.rect.width,p.rect.height); px=p.get_pixmap(matrix=pymupdf.Matrix(z,z),alpha=False); Image.frombytes('RGB',[px.width,px.height],px.samples).save('assets/thumbnails/certs/new-python-certificate.webp','WEBP',quality=82)"
```

*(If you skip thumbnail generation, leave `"thumbnailPath": ""` and the card will display a clean placeholder until you add one.)*

## Step 3 — Add an Entry to `content/certificates.json`
Open `content/certificates.json` and add a new object inside the `"certificates"` array:

```json
{
  "id": "new-python-certificate",
  "title": "Python Programming Foundations",
  "issuer": "Issuing Institution Name",
  "issueDate": "Jan 2027",
  "credentialId": "CERT-ID-FROM-PDF",
  "scoreBadge": "",
  "category": "Programming & Computer Science",
  "type": "Technical Course",
  "description": "Short factual summary describing what the course covers.",
  "pdfPath": "assets/documents/certificates/new-python-certificate.pdf",
  "thumbnailPath": "assets/thumbnails/certs/new-python-certificate.webp",
  "verificationUrl": "",
  "featured": false,
  "supportingDocuments": []
}
```

### Important Accuracy Checklist
- Use one card per unique credential. If you have a marksheet or alternate PDF for the **same** course, list it inside `"supportingDocuments"` instead of creating a duplicate card.
- Only add `"verificationUrl"` if it is a real, working official URL from the issuer.
- Never invent scores, certificate IDs, grades, or dates.

## Step 4 — Test Preview & Download Locally
Run a quick local server in the project root:
```bash
python -m http.server 8000
```
Open `http://localhost:8000`, scroll to **Certifications, Masterclasses & Awards**, and check:
1. The new card appears under the right category filter.
2. The thumbnail loads crisply.
3. **Preview PDF** opens the document inside the modal (zoom, pages, print, fullscreen work).
4. **Download PDF** downloads the exact original PDF file.

## Step 5 — Publish to GitHub Pages
Commit and push the new PDF, WebP thumbnail, and updated `content/certificates.json` to your `My-Profile` repository (`main` branch). GitHub Pages serves the updated site automatically within ~1–2 minutes.
