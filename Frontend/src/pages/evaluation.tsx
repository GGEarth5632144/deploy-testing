import React, { useState } from "react";
import { Form, Input, Rate, Button, Card, Typography, message, Row, Col } from "antd";
import { SendOutlined } from "@ant-design/icons";
import { usePageGuard } from "../hooks/usePageGuard";

const { Title, Text } = Typography;
const { TextArea } = Input;

const ActivityEvaluation: React.FC = () => {
    usePageGuard();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const onFinish = (values: any) => {
        setLoading(true);
        console.log("Success:", values);
        setTimeout(() => {
            message.success("Evaluation submitted successfully!");
            setLoading(false);
            form.resetFields();
        }, 1000);
    };

    return (
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
            <div style={{ marginBottom: "20px" }}>
                <Title level={4} style={{ margin: 0 }}>Activity Evaluation Form</Title>
                <Text type="secondary">Please rate your experience with the club activity and provide feedback</Text>
            </div>

            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{
                    clubName: "Music Club", // Example default or fetched data
                }}
            >
                <Card style={{ marginBottom: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item
                                label="Activity Name"
                                name="activityName"
                                rules={[{ required: true, message: "Please enter activity name" }]}
                            >
                                <Input placeholder="Enter activity name" style={{ borderRadius: "6px" }} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                label="Club Name"
                                name="clubName"
                            >
                                <Input placeholder="Club Name" disabled style={{ borderRadius: "6px" }} />
                            </Form.Item>
                        </Col>
                    </Row>
                </Card>

                <Card style={{ marginBottom: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                    <Title level={5} style={{ marginBottom: "20px" }}>Rating Categories</Title>

                    <div style={{ marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div style={{ fontWeight: 500 }}>Overall</div>
                            <Text type="secondary" style={{ fontSize: "12px" }}>Overall experience and satisfaction</Text>
                        </div>
                        <Form.Item name="ratingOverall" noStyle rules={[{ required: true, message: "Please rate" }]}>
                            <Rate style={{ color: "#bdc3c7" }} /* Default gray, active yellow handled by antd */ />
                        </Form.Item>
                    </div>

                    <div style={{ marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div style={{ fontWeight: 500 }}>Activity Content</div>
                            <Text type="secondary" style={{ fontSize: "12px" }}>Quality and relevance of content</Text>
                        </div>
                        <Form.Item name="ratingContent" noStyle rules={[{ required: true, message: "Please rate" }]}>
                            <Rate />
                        </Form.Item>
                    </div>

                    <div style={{ marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div style={{ fontWeight: 500 }}>Organization</div>
                            <Text type="secondary" style={{ fontSize: "12px" }}>Planning and execution quality</Text>
                        </div>
                        <Form.Item name="ratingOrganization" noStyle rules={[{ required: true, message: "Please rate" }]}>
                            <Rate />
                        </Form.Item>
                    </div>

                    <div style={{ marginBottom: "0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div style={{ fontWeight: 500 }}>Participation</div>
                            <Text type="secondary" style={{ fontSize: "12px" }}>Engagement and involvement level</Text>
                        </div>
                        <Form.Item name="ratingParticipation" noStyle rules={[{ required: true, message: "Please rate" }]}>
                            <Rate />
                        </Form.Item>
                    </div>
                </Card>

                <Card style={{ marginBottom: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                    <Form.Item
                        label="Comments & Feedback"
                        name="feedback"
                    >
                        <TextArea
                            rows={4}
                            placeholder="Share your thoughts, suggestions, or feedback about the activity..."
                            style={{ borderRadius: "6px", resize: "none" }}
                        />
                    </Form.Item>
                </Card>

                <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    icon={<SendOutlined />}
                    style={{
                        width: "100%",
                        height: "48px",
                        borderRadius: "8px",
                        fontSize: "16px",
                        background: "#FF5722", // Orange color from screenshot
                        borderColor: "#FF5722"
                    }}
                >
                    Submit Evaluation
                </Button>
            </Form>
        </div>
    );
};

export default ActivityEvaluation;
