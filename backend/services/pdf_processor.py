import io
from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document


async def process_pdf(file_bytes: bytes, filename: str) -> list[Document]:
    reader = PdfReader(io.BytesIO(file_bytes))
    docs = []
    for page_num, page in enumerate(reader.pages):
        text = page.extract_text()
        if text and text.strip():
            docs.append(
                Document(
                    page_content=text,
                    metadata={"source": filename, "page": page_num + 1},
                )
            )

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", " ", ""],
    )
    return splitter.split_documents(docs)
