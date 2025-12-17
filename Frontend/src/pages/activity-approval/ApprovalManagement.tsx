import React, { useState } from "react";
import { Tag, Button, Input, Modal, Radio, Typography } from "antd";
import { EyeOutlined, SearchOutlined } from "@ant-design/icons";
import { motion } from "framer-motion";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/th"; // optional: if want Thai locale
import "./ApprovalManagement.css";

dayjs.extend(relativeTime);

import type { IApproval } from "../../Interface/Approval";
import { ActivityApprovalService } from "../../services/https/activity-approval/activity-approval";

const { Title, Text } = Typography;

// STATUS TYPE
type ActivityStatus = "approved" | "pending" | "rejected";

/** Map Status ID to UI Status */
const getStatusType = (statusId?: number): ActivityStatus => {
  switch (statusId) {
    case 1: return "pending";
    case 2: return "approved";
    case 3: return "rejected";
    default: return "pending";
  }
};

// STATUS MAP
const statusMap: Record<ActivityStatus, { text: string; color: string }> = {
  approved: { text: "อนุมัติแล้ว", color: "green" },
  pending: { text: "รอการอนุมัติ", color: "gold" },
  rejected: { text: "ปฏิเสธ", color: "red" },
};

const ApprovalManagement: React.FC = () => {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<ActivityStatus | "all">("all");

  // DATA STATE
  const [approvals, setApprovals] = useState<IApproval[]>([]);

  const fetchApprovals = async () => {
    try {
      const token = localStorage.getItem("token") || "";
      const res = await ActivityApprovalService.getAllApprovals(token);
      setApprovals(res);
    } catch (err) {
      console.error("Failed to fetch approvals:", err);
    }
  };

  React.useEffect(() => {
    fetchApprovals();
  }, []);

  // SEARCH FILTER
  const filtered = approvals.filter((item) => {
    const statusType = getStatusType(item.status_id);
    const matchesSearch = item.activity?.name?.toLowerCase().includes(search.toLowerCase()) || false;
    const matchesStatus = filterStatus === "all" || statusType === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // MODAL STATES
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<IApproval | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const openModal = (record: IApproval) => {
    setSelectedApproval(record);
    setOpenDetail(true);
    setIsRejecting(false);
    setRejectReason("");
  };

  // --- ✔ ACTION HANDLERS ---
  const handleApprove = async () => {
    if (!selectedApproval || !selectedApproval.ID) return;

    try {
      const token = localStorage.getItem("token") || "";
      await ActivityApprovalService.approveRequest(selectedApproval.ID, "", token);

      // Update local state
      const updated = approvals.map((a) =>
        a.ID === selectedApproval.ID ? { ...a, status_id: 2 } : a // 2 = Approved
      );

      setApprovals(updated);
      setOpenDetail(false);
    } catch (err) {
      console.error("Approve failed:", err);
    }
  };

  const handleReject = async () => {
    if (!selectedApproval || !selectedApproval.ID) return;

    // If not yet in rejecting mode, switch to it
    if (!isRejecting) {
      setIsRejecting(true);
      return;
    }

    try {
      const token = localStorage.getItem("token") || "";
      await ActivityApprovalService.rejectRequest(selectedApproval.ID, rejectReason, token);

      // Update local state
      const updated = approvals.map((a) =>
        a.ID === selectedApproval.ID ? { ...a, status_id: 3 } : a // 3 = Rejected
      );

      console.log(`Rejected ${selectedApproval.activity?.name} with reason: ${rejectReason}`);

      setApprovals(updated);
      setOpenDetail(false);
      setIsRejecting(false);
      setRejectReason("");
    } catch (err) {
      console.error("Reject failed:", err);
    }
  };

  const handleCancelReject = () => {
    setIsRejecting(false);
    setRejectReason("");
  };

  return (
    <div className="approval-container">
      <h1 className="page-title">อนุมัติและตรวจสอบกิจกรรม</h1>
      <p className="page-subtitle">ตรวจสอบและอนุมัติรายการกิจกรรมที่ผ่านมา</p>

      {/* SUMMARY CARDS */}
      <div className="summary-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {[
          { title: "รอการอนุมัติ", value: approvals.filter(a => a.status_id === 1).length, color: "gold", icon: "⏳" },
          { title: "อนุมัติแล้ว", value: approvals.filter(a => a.status_id === 2).length, color: "green", icon: "✅" },
          { title: "ปฏิเสธ", value: approvals.filter(a => a.status_id === 3).length, color: "red", icon: "❌" }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="glass-card"
            style={{
              background: '#fff',
              borderRadius: 16,
              padding: '24px 32px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: '1px solid rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer'
            }}
          >
            <div style={{ position: 'absolute', right: -10, top: -10, fontSize: '100px', opacity: 0.1, transform: 'rotate(15deg)' }}>
              {stat.icon}
            </div>
            <p style={{ fontSize: '16px', color: '#8c8c8c', margin: 0, fontWeight: 500 }}>{stat.title}</p>
            <p style={{ fontSize: '48px', fontWeight: 'bold', margin: '8px 0 0 0', color: stat.color === 'gold' ? '#faad14' : stat.color === 'green' ? '#52c41a' : '#ff4d4f' }}>
              {stat.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* SEARCH */}
      <div className="action-bar">
        <Radio.Group
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          optionType="button"
          buttonStyle="solid"
        >
          <Radio.Button value="all">ทั้งหมด</Radio.Button>
          <Radio.Button value="pending">รอการอนุมัติ</Radio.Button>
          <Radio.Button value="approved">อนุมัติแล้ว</Radio.Button>
          <Radio.Button value="rejected">ปฏิเสธ</Radio.Button>
        </Radio.Group>
        <Input
          placeholder="ค้นหารายการ..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 260 }}
        />
      </div>

      {/* CARD LIST VIEW */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 24 }}>
        {filtered.map((item) => {
          const status = getStatusType(item.status_id);
          return (
            <motion.div
              key={item.ID}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="glass-card"
              style={{
                background: '#fff',
                borderRadius: 16,
                padding: 24,
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                border: '1px solid rgba(0,0,0,0.05)',
                cursor: 'pointer'
              }}
              onClick={() => openModal(item)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <Title level={4} style={{ margin: 0, marginBottom: 8, color: '#1f1f1f' }}>{item.activity?.name || "ไม่ระบุชื่อ"}</Title>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Text type="secondary" style={{ fontSize: 14 }}>
                      <span style={{ fontWeight: 500 }}>{item.activity?.club?.club_name || "ไม่ระบุชมรม"}</span> • {dayjs(item.CreatedAt).format("DD/MM/YYYY")}
                    </Text>
                  </div>
                  <div>
                    <Tag style={{ padding: '4px 12px', fontSize: 14, borderRadius: 20 }}>
                      งบประมาณ: ฿{(item.activity?.budget || 0).toLocaleString()}
                    </Tag>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
                  <Tag
                    color={statusMap[status].color}
                    style={{
                      fontSize: 14,
                      padding: '6px 16px',
                      borderRadius: 20,
                      margin: 0,
                      border: 'none',
                      fontWeight: 600
                    }}
                  >
                    {statusMap[status].text}
                  </Tag>
                  <Button
                    type="link"
                    icon={<EyeOutlined />}
                    style={{ padding: 0, height: 'auto' }}
                  >
                    ดูรายละเอียด
                  </Button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* DETAIL MODAL */}
      <Modal
        title={<span style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff7a45' }}>รายละเอียดกิจกรรม</span>}
        open={openDetail}
        onCancel={() => setOpenDetail(false)}
        footer={null}
        width={800}
        centered
        styles={{ body: { padding: '24px 12px' } }}
      >
        {selectedApproval && (
          <div className="detail-container">
            {/* Grid Layout for Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 48px', marginBottom: '32px' }}>
              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>ชื่อกิจกรรม</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>{selectedApproval.activity?.name || "-"}</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>ชื่อชมรม</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>{selectedApproval.activity?.club?.club_name || "-"}</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>วันที่จัดกิจกรรม</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>{dayjs(selectedApproval.activity?.register_open_at).format("DD/MM/YYYY")}</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>เวลา</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>09:00-15:00 น.</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>สถานที่</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>{selectedApproval.activity?.location || "-"}</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>จำนวนผู้เข้าร่วม</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>{selectedApproval.activity?.max_participants || 0} คน</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>งบประมาณ</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>฿{(selectedApproval.activity?.budget || 0).toLocaleString()}</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>ผู้จัดการกิจกรรม</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>{selectedApproval.user?.username || "-"}</Text>
              </div>

              <div>
                <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '8px' }}>อีเมล</Text>
                <Text style={{ fontSize: '16px', color: '#4a4a4a' }}>{selectedApproval.user?.email || "-"}</Text>
              </div>
            </div>

            {/* Description Section */}
            <div style={{ marginBottom: '32px' }}>
              <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '12px' }}>รายละเอียดกิจกรรม</Text>
              <div style={{ background: '#f5f5f5', padding: '16px', borderRadius: '8px', minHeight: '80px' }}>
                <Text style={{ color: '#666' }}>ID: {selectedApproval.ID} (สามารถเพิ่มฟิลด์รายละเอียดใน Interface เพื่อแสดงผลตรงนี้ได้)</Text>
              </div>
            </div>

            {getStatusType(selectedApproval.status_id) === "rejected" && (
              <div style={{ background: '#fff1f0', padding: '16px', borderRadius: '8px', marginBottom: '32px', border: '1px solid #ffa39e' }}>
                <Text strong style={{ color: '#cf1322' }}>เหตุผลที่ปฏิเสธ: </Text>
                <Text style={{ color: '#cf1322' }}>{selectedApproval.comment || "ไม่ระบุ"}</Text>
              </div>
            )}

            {getStatusType(selectedApproval.status_id) === "approved" && (
              <div style={{ background: '#f6ffed', padding: '16px', borderRadius: '8px', marginBottom: '32px', border: '1px solid #b7eb8f', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Text strong style={{ color: '#389e0d', display: 'block' }}>อนุมัติแล้ว</Text>
                  <Text style={{ color: '#389e0d', fontSize: '14px' }}>วันที่อนุมัติ: {selectedApproval.approve_at ? dayjs(selectedApproval.approve_at).format("DD/MM/YYYY") : "-"}</Text>
                </div>
              </div>
            )}

            {/* Actions */}
            {getStatusType(selectedApproval.status_id) === "pending" && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '40px' }}>
                {!isRejecting ? (
                  <>
                    <motion.div whileHover={{ y: -4, transition: { duration: 0.2 } }}>
                      <Button
                        danger
                        size="large"
                        onClick={handleReject}
                        style={{ height: '48px', padding: '0 40px', fontSize: '16px', borderRadius: '8px' }}
                      >
                        ปฏิเสธ
                      </Button>
                    </motion.div>
                    <Button
                      type="primary"
                      size="large"
                      style={{ background: "#389e0d", borderColor: "#389e0d", height: '48px', padding: '0 40px', fontSize: '16px', borderRadius: '8px' }}
                      onClick={handleApprove}
                    >
                      อนุมัติ
                    </Button>
                  </>
                ) : (
                  <div style={{ width: '100%', textAlign: 'center' }}>
                    <Text strong style={{ display: 'block', marginBottom: '12px', textAlign: 'left' }}>ระบุเหตุผลที่ปฏิเสธ</Text>
                    <Input.TextArea
                      rows={3}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="กรอกเหตุผลที่ปฏิเสธ..."
                      style={{ marginBottom: '16px' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                      <Button onClick={handleCancelReject} size="large">
                        ยกเลิก
                      </Button>
                      <Button
                        danger
                        type="primary"
                        size="large"
                        onClick={handleReject}
                        disabled={!rejectReason.trim()}
                      >
                        ยืนยันการปฏิเสธ
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ApprovalManagement;
