import { Link } from "react-router-dom";

function PageShell({ title, description }) {
    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-3xl mx-auto bg-white border p-6">
                <div className="flex items-center justify-between border-b pb-3 mb-4">
                    <h1 className="text-2xl font-semibold">{title}</h1>
                    <Link to="/dashboard" className="text-sm underline">
                        Back to Dashboard
                    </Link>
                </div>
                <p className="text-gray-600">{description}</p>
            </div>
        </div>
    );
}

export default PageShell;
