from pydantic import BaseModel, ConfigDict


class DataSourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    source_type: str | None = None
    author: str | None = None
    year: int | None = None
    page_reference: str | None = None
    url: str | None = None
    notes: str | None = None
