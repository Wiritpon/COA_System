import { Route } from "react-router";
import CertificateIndex from "./certificates/index";
import CertificateEdit from "./certificates/edit";
import CertificatePdf from "./certificates/pdf";
import ProductIndex from "./products/index";
import ProductEdit from "./products/edit";
import LotIndex from "./lots/index";
import LotEdit from "./lots/edit";
import TestIndicatorIndex from "./test-indicators/index";
import TestIndicatorEdit from "./test-indicators/edit";

export default function CertificateRoutes() {
    return (
        <Route path="certificate">
            {/* Certificates */}
            <Route path="certificates">
                <Route index element={<CertificateIndex />} />
                <Route path="create" element={<CertificateEdit />} />
                <Route path=":id" element={<CertificateEdit />} />
                <Route path=":id/pdf" element={<CertificatePdf />} />
            </Route>

            {/* Products */}
            <Route path="products">
                <Route index element={<ProductIndex />} />
                <Route path="create" element={<ProductEdit />} />
                <Route path=":id" element={<ProductEdit />} />
            </Route>

            {/* Lots */}
            <Route path="lots">
                <Route index element={<LotIndex />} />
                <Route path="create" element={<LotEdit />} />
                <Route path=":id" element={<LotEdit />} />
            </Route>

            {/* Test Indicators */}
            <Route path="test-indicators">
                <Route index element={<TestIndicatorIndex />} />
                <Route path="create" element={<TestIndicatorEdit />} />
                <Route path=":id" element={<TestIndicatorEdit />} />
            </Route>
        </Route>
    )
}