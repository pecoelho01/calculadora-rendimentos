"use client";

import { AccountStorageBar } from "../_components/account-storage-bar";
import { MessageNotice } from "../_components/message-notice";
import { usePortfoliosContext } from "../_components/portfolios-provider";
import { MethodologyNotes } from "./_components/methodology-notes";

export default function NotesPage() {
  const { identity, accountFeedback } = usePortfoliosContext();

  return (
    <main className="content notes-page">
      {accountFeedback}
      <AccountStorageBar />
      <div className="page-heading">
        <div>
          <h1>Como calculamos a rentabilidade</h1>
          <p>
            A metodologia por trás de cada número que vês nas tuas carteiras.
          </p>
        </div>
      </div>
      <MessageNotice />
      <MethodologyNotes isAccountMode={identity !== null} />
    </main>
  );
}
