import LinkPreviewCard from "@/components/app/LinkPreviewCard";

export default function JournalAttachmentSection({preview, className, titleClassName, cardClassName, titleAs: Title = 'h2'}) {
    return (
        <section className={className}>
            <Title className={titleClassName}>첨부 자료</Title>
            <div className={cardClassName}>
                <LinkPreviewCard preview={preview} isLink/>
            </div>
        </section>
    );
}
