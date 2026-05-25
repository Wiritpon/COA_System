import { FiFileText, FiPackage, FiList, FiActivity } from "react-icons/fi";
import { IModuleMeta } from "../../src/modules/config/domains/entities/module.meta";

export const CertificateMeta: IModuleMeta = {
    key: 'certificate',
    name: 'Certificate',
    description: 'Manage Certificate of Analysis, Product Specifications, and Raw Material Specifications.',
    version: '1.0.0',
    author: 'System',
    icon: FiFileText,
    permissions: {},
    menu: () => ({
        key: 'certificate',
        name: 'Certificate',
        description: 'Manage Certificate of Analysis, Product Specifications, and Raw Material Specifications.',
        color: 'green',
        icon: FiFileText,
        children: [
            {
                key: 'products',
                name: 'สินค้า',
                icon: FiPackage,
                route: '/backoffice/certificate/products'
            },
            {
                key: 'test-indicators',
                name: 'รายการทดสอบ',
                icon: FiActivity,
                route: '/backoffice/certificate/test-indicators'
            },
            {
                key: 'lots',
                name: 'Lot สินค้า',
                icon: FiList,
                route: '/backoffice/certificate/lots'
            },
            {
                key: 'certificates',
                name: 'รายการ Certificate',
                icon: FiFileText,
                route: '/backoffice/certificate/certificates'
            },
        ]
    }),
    routes: () => {
        const CertificateRoutes = require("./ui/backoffice/routes").default;
        return CertificateRoutes();
    }
};