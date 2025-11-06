"use client";

import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../components/ui/card";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Separator } from "../components/ui/separator";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const API_URL = "http://192.168.221.1:8000/analyze_contract/";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      if (selected.type === "application/pdf") {
        setFile(selected);
        setMessage("");
      } else {
        setMessage("Please upload a valid PDF file");
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("No file selected");
      return;
    }

    setLoading(true);
    setMessage("Analyzing contract...");
    setAnalysis(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();
      setAnalysis(data.analysis);
      setMessage("✅ Analysis completed!");
    } catch (err: any) {
      setMessage(`❌ Upload failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900 py-12 px-6 dark:bg-[#0B0B12] dark:text-gray-100 transition-colors duration-300">
      <div className="max-w-5xl mx-auto space-y-10">
        <h1 className="text-4xl font-extrabold text-center text-purple-600 dark:text-purple-400">
          Contract Analyzer Dashboard
        </h1>

        {/* Upload Section */}
        <Card className="bg-white dark:bg-[#14141F] border border-purple-300/30 dark:border-purple-700/40 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Upload Contract PDF
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="border border-purple-500/40 rounded-lg p-3 text-sm bg-gray-50 dark:bg-[#1E1E2E] cursor-pointer w-full text-gray-700 dark:text-gray-100"
            />

            <Button
              onClick={handleUpload}
              disabled={!file || loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white transition"
            >
              {loading ? "Analyzing..." : "Upload & Analyze"}
            </Button>

            {loading && (
              <Progress value={70} className="h-2 bg-gray-300 dark:bg-gray-800" />
            )}

            {message && (
              <p className="text-sm text-center text-purple-700 dark:text-purple-300">
                {message}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Display Results */}
        {analysis && (
          <div className="space-y-8">
            {/* Summary Section */}
            <Card className="bg-white dark:bg-[#14141F] border border-purple-300/30 dark:border-purple-700/40 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">
                  📘 Contract Analysis Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {analysis.formatted_report}
                </p>

                <Separator className="my-4 bg-purple-400/40 dark:bg-purple-700/40" />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {analysis.summary_report.total_clauses}
                    </p>
                    <p className="text-xs text-gray-500">Total Clauses</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-yellow-500">
                      {analysis.summary_report.medium_risk_clauses}
                    </p>
                    <p className="text-xs text-gray-500">Medium Risk</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-500">
                      {analysis.summary_report.high_risk_clauses}
                    </p>
                    <p className="text-xs text-gray-500">High Risk</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-500">
                      {analysis.summary_report.low_risk_clauses}
                    </p>
                    <p className="text-xs text-gray-500">Low Risk</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Clause Details Accordion */}
            <Card className="bg-white dark:bg-[#14141F] border border-purple-300/30 dark:border-purple-700/40 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">
                  📄 Clause Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="space-y-2">
                  {Object.entries(analysis.clauses).map(([key, clause]: any) => (
                    <AccordionItem
                      key={key}
                      value={clause.clause_title}
                      className="border border-purple-400/30 dark:border-purple-800/40 rounded-lg bg-gray-50 dark:bg-[#1B1B2A]"
                    >
                      <AccordionTrigger className="px-4 text-left font-medium">
                        {clause.clause_title}
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 text-sm space-y-2">
                        <p>
                          <strong>Summary:</strong> {clause.summary}
                        </p>
                        <p>
                          <strong>Classification:</strong>{" "}
                          {clause.classification}
                        </p>

                        <div>
                          <strong>Key Terms:</strong>
                          <ul className="list-disc list-inside text-gray-700 dark:text-gray-300">
                            {clause.key_terms.map((t: string, i: number) => (
                              <li key={i}>{t}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <strong>Strengths:</strong>
                          <ul className="list-disc list-inside text-green-600 dark:text-green-400">
                            {clause.strengths.map((s: string, i: number) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <strong>Weaknesses:</strong>
                          <ul className="list-disc list-inside text-red-600 dark:text-red-400">
                            {clause.weaknesses.map((w: string, i: number) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <strong>Recommendations:</strong>
                          <ul className="list-disc list-inside text-yellow-600 dark:text-yellow-400">
                            {clause.recommendations.map(
                              (r: string, i: number) => (
                                <li key={i}>{r}</li>
                              )
                            )}
                          </ul>
                        </div>

                        <p>
                          <strong>Verdict:</strong>{" "}
                          <span className="text-purple-600 dark:text-purple-300">
                            {clause.verdict}
                          </span>
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
