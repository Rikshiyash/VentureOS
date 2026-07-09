from fastapi import APIRouter, UploadFile, File, HTTPException
import io

router = APIRouter()


@router.post("")
async def upload_document(file: UploadFile = File(...)):
    """
    Accepts a PDF or DOCX file and extracts its text content.
    The returned text can be passed in AnalysisRequest.uploaded_doc_content.
    """
    filename = file.filename or ""
    content = await file.read()

    extracted_text = ""

    if filename.lower().endswith(".pdf"):
        try:
            import fitz  # PyMuPDF
            doc = fitz.open(stream=content, filetype="pdf")
            for page in doc:
                extracted_text += page.get_text()
            doc.close()
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {str(e)}")

    elif filename.lower().endswith(".docx"):
        try:
            from docx import Document
            doc = Document(io.BytesIO(content))
            extracted_text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse DOCX: {str(e)}")

    else:
        raise HTTPException(status_code=400, detail="Unsupported file type. Only .pdf and .docx are accepted.")

    word_count = len(extracted_text.split())
    return {
        "filename": filename,
        "word_count": word_count,
        "extracted_text": extracted_text[:50000],  # Cap at 50K chars
    }
